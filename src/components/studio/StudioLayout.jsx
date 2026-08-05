import { useEffect, useRef, useState } from "react";
import StudioHeader from "./StudioHeader";
import BuildingViewport from "./BuildingViewport";
import ConversationPanel from "../conversation/ConversationPanel";
import ProjectIntelligence from "./ProjectIntelligence";
import PanelFrame from "./layout/PanelFrame";
import ResizeHandle from "./layout/ResizeHandle";
import LiveTimeline from "./layout/LiveTimeline";
import NotificationStack from "./layout/NotificationStack";
import ShortcutsOverlay from "./layout/ShortcutsOverlay";
import useStudioStore, { useLivingIntelligenceMode } from "../../store/studioStore";

const MIN_SIDE_PERCENT = 16;
const MAX_SIDE_PERCENT = 42;
const MIN_CENTER_PERCENT = 28;

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function isTypingTarget(el) {
  if (!el) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
}

function PanelSlot({ widthPercent, hidden, children }) {
  return (
    <div
      style={{ width: `${widthPercent}%` }}
      className={cx(
        "min-w-0 shrink-0 transition-[width,opacity] duration-300 ease-in-out",
        hidden && "pointer-events-none opacity-0"
      )}
    >
      {children}
    </div>
  );
}

export default function StudioLayout() {
  const panelSizes = useStudioStore((state) => state.panelSizes);
  const setPanelSizes = useStudioStore((state) => state.setPanelSizes);
  const resetPanelSizes = useStudioStore((state) => state.resetPanelSizes);
  const maximizedPanel = useStudioStore((state) => state.maximizedPanel);
  const setMaximizedPanel = useStudioStore((state) => state.setMaximizedPanel);
  const exitMaximized = useStudioStore((state) => state.exitMaximized);
  const activeStage = useStudioStore((state) => state.activeStage);
  const isTyping = useStudioStore((state) => state.isTyping);
  const aiRunActive = useStudioStore((state) => state.aiRunActive);
  const mode = useLivingIntelligenceMode();

  const [liveSizes, setLiveSizes] = useState(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const workspaceRef = useRef(null);

  const effectiveSizes = liveSizes ?? panelSizes;

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        if (shortcutsOpen) {
          setShortcutsOpen(false);
          return;
        }
        if (maximizedPanel) exitMaximized();
        return;
      }

      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;

      if (e.code === "Slash") {
        e.preventDefault();
        setShortcutsOpen((open) => !open);
        return;
      }

      if (isTypingTarget(document.activeElement)) return;

      if (e.code === "Digit0") {
        e.preventDefault();
        resetPanelSizes();
        setLiveSizes(null);
        return;
      }

      if (e.code === "Digit1") {
        e.preventDefault();
        setMaximizedPanel("conversation");
        return;
      }

      if (e.code === "Digit2") {
        e.preventDefault();
        setMaximizedPanel("building");
        return;
      }

      if (e.code === "Digit3") {
        e.preventDefault();
        setMaximizedPanel("intelligence");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcutsOpen, maximizedPanel, exitMaximized, resetPanelSizes, setMaximizedPanel]);

  function startResize(edge) {
    return function onMouseDown(e) {
      if (maximizedPanel) return;
      e.preventDefault();

      const container = workspaceRef.current;
      if (!container) return;

      const containerWidth = container.getBoundingClientRect().width;
      const startX = e.clientX;
      const startSizes = { ...panelSizes };

      function onMouseMove(moveEvent) {
        const deltaPercent =
          ((moveEvent.clientX - startX) / containerWidth) * 100;

        const next = { ...startSizes };

        if (edge === "left") {
          next.conversation = clamp(
            startSizes.conversation + deltaPercent,
            MIN_SIDE_PERCENT,
            MAX_SIDE_PERCENT
          );
          next.building = 100 - next.conversation - startSizes.intelligence;
        } else {
          next.intelligence = clamp(
            startSizes.intelligence - deltaPercent,
            MIN_SIDE_PERCENT,
            MAX_SIDE_PERCENT
          );
          next.building = 100 - startSizes.conversation - next.intelligence;
        }

        if (next.building < MIN_CENTER_PERCENT) return;
        setLiveSizes(next);
      }

      function onMouseUp() {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
        setLiveSizes((current) => {
          if (current) setPanelSizes(current);
          return null;
        });
      }

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    };
  }

  function handleResetBoundary() {
    resetPanelSizes();
    setLiveSizes(null);
  }

  function widthFor(panel) {
    if (maximizedPanel) return maximizedPanel === panel ? 100 : 0;
    return effectiveSizes[panel];
  }

  function isHidden(panel) {
    return Boolean(maximizedPanel) && maximizedPanel !== panel;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <StudioHeader />

      <NotificationStack />

      <ShortcutsOverlay
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />

      <main className="mx-auto max-w-[1900px] p-8">
        <div
          ref={workspaceRef}
          className="flex items-stretch overflow-hidden"
          style={{ height: "calc(100vh - 260px)", minHeight: 560 }}
        >
          <PanelSlot widthPercent={widthFor("conversation")} hidden={isHidden("conversation")}>
            <PanelFrame
              label="Conversation"
              shortcutHint="⌘1"
              isActiveStage={activeStage === "conversation" || (!aiRunActive && isTyping)}
              mode={mode}
              isMaximized={maximizedPanel === "conversation"}
              onToggleMaximize={() => setMaximizedPanel("conversation")}
            >
              <ConversationPanel />
            </PanelFrame>
          </PanelSlot>

          {!maximizedPanel && (
            <ResizeHandle
              onMouseDown={startResize("left")}
              onDoubleClick={handleResetBoundary}
              label="Resize the conversation and building panels"
            />
          )}

          <PanelSlot widthPercent={widthFor("building")} hidden={isHidden("building")}>
            <PanelFrame
              label="Building Workspace"
              shortcutHint="⌘2"
              isActiveStage={activeStage === "building"}
              mode={mode}
              isMaximized={maximizedPanel === "building"}
              onToggleMaximize={() => setMaximizedPanel("building")}
            >
              <BuildingViewport />
            </PanelFrame>
          </PanelSlot>

          {!maximizedPanel && (
            <ResizeHandle
              onMouseDown={startResize("right")}
              onDoubleClick={handleResetBoundary}
              label="Resize the building and intelligence panels"
            />
          )}

          <PanelSlot widthPercent={widthFor("intelligence")} hidden={isHidden("intelligence")}>
            <PanelFrame
              label="Executive Intelligence"
              shortcutHint="⌘3"
              isActiveStage={activeStage === "intelligence"}
              mode={mode}
              isMaximized={maximizedPanel === "intelligence"}
              onToggleMaximize={() => setMaximizedPanel("intelligence")}
            >
              <div className="h-full overflow-y-auto pr-1">
                <ProjectIntelligence />
              </div>
            </PanelFrame>
          </PanelSlot>
        </div>

        <div className="mt-8 h-20 rounded-[28px] border border-gray-200 bg-white shadow-sm">
          <LiveTimeline />
        </div>
      </main>
    </div>
  );
}
