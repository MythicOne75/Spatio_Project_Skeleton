import { create } from "zustand";

const PANEL_SIZES_KEY = "spatio.studio.panelSizes";
const TIMELINE_LIMIT = 50;

export const DEFAULT_PANEL_SIZES = {
  conversation: 24,
  building: 52,
  intelligence: 24,
};

export const STAGE_LABELS = {
  conversation: "Conversation",
  building: "Building Workspace",
  intelligence: "Executive Intelligence",
  timeline: "Timeline",
};

function loadPanelSizes() {
  try {
    const raw = window.localStorage.getItem(PANEL_SIZES_KEY);
    if (!raw) return DEFAULT_PANEL_SIZES;

    const parsed = JSON.parse(raw);
    const total =
      (parsed.conversation ?? 0) + (parsed.building ?? 0) + (parsed.intelligence ?? 0);

    if (total < 90 || total > 110) return DEFAULT_PANEL_SIZES;

    return { ...DEFAULT_PANEL_SIZES, ...parsed };
  } catch {
    return DEFAULT_PANEL_SIZES;
  }
}

function savePanelSizes(sizes) {
  try {
    window.localStorage.setItem(PANEL_SIZES_KEY, JSON.stringify(sizes));
  } catch {
    // Storage unavailable (private browsing, quota) — layout still works in-memory.
  }
}

function makeTimelineEvent(stage, label, detail, status) {
  return {
    id: crypto.randomUUID(),
    stage,
    label,
    detail: detail ?? null,
    status,
    timestamp: Date.now(),
  };
}

function closeActiveEvents(timeline) {
  return timeline.map((event) =>
    event.status === "active" ? { ...event, status: "done" } : event
  );
}

const useStudioStore = create((set, get) => ({
  aiRunActive: false,
  activeStage: null,
  isTyping: false,

  timeline: [],
  notifications: [],

  panelSizes: loadPanelSizes(),
  maximizedPanel: null,

  layoutMode: "single",

  beginAIRun: (label, detail) => {
    const event = makeTimelineEvent("conversation", label, detail, "active");

    set((state) => ({
      aiRunActive: true,
      activeStage: "conversation",
      timeline: [...closeActiveEvents(state.timeline), event].slice(
        -TIMELINE_LIMIT
      ),
    }));

    return event.id;
  },

  advanceStage: (stage, label, detail) => {
    const event = makeTimelineEvent(stage, label, detail, "active");

    set((state) => ({
      activeStage: stage,
      timeline: [...closeActiveEvents(state.timeline), event].slice(
        -TIMELINE_LIMIT
      ),
    }));

    return event.id;
  },

  completeAIRun: (label, detail) => {
    const event = makeTimelineEvent("timeline", label, detail, "done");

    set((state) => ({
      aiRunActive: false,
      activeStage: null,
      timeline: [...closeActiveEvents(state.timeline), event].slice(
        -TIMELINE_LIMIT
      ),
    }));
  },

  failAIRun: (label, detail) => {
    const event = makeTimelineEvent("timeline", label, detail, "error");

    set((state) => ({
      aiRunActive: false,
      activeStage: null,
      timeline: [...closeActiveEvents(state.timeline), event].slice(
        -TIMELINE_LIMIT
      ),
    }));
  },

  pushNotification: (notification) => {
    const entry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      type: "info",
      ...notification,
    };

    set((state) => ({
      notifications: [...state.notifications, entry],
    }));

    return entry.id;
  },

  dismissNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  setPanelSizes: (sizes) => {
    savePanelSizes(sizes);
    set({ panelSizes: sizes });
  },

  resetPanelSizes: () => {
    savePanelSizes(DEFAULT_PANEL_SIZES);
    set({ panelSizes: DEFAULT_PANEL_SIZES, maximizedPanel: null });
  },

  setMaximizedPanel: (panel) =>
    set((state) => ({
      maximizedPanel: state.maximizedPanel === panel ? null : panel,
    })),

  exitMaximized: () => set({ maximizedPanel: null }),

  setTyping: (value) => set({ isTyping: value }),

  getIsBusy: () => get().aiRunActive,
}));

export function getLivingIntelligenceMode({ aiRunActive, activeStage, isTyping }) {
  if (aiRunActive) {
    return activeStage === "intelligence" ? "speaking" : "thinking";
  }

  if (isTyping) return "listening";

  return "idle";
}

export function useLivingIntelligenceMode() {
  return useStudioStore((state) =>
    getLivingIntelligenceMode({
      aiRunActive: state.aiRunActive,
      activeStage: state.activeStage,
      isTyping: state.isTyping,
    })
  );
}

export default useStudioStore;
