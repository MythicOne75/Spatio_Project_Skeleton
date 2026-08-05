import useProjectStore from "../../store/projectStore";
import useStudioStore from "../../store/studioStore";
import IntentInterpreter from "../intents/IntentInterpreter";

const interpreter = new IntentInterpreter();

export const FALLBACK_REPLY =
  "I understand. I'll incorporate that into the project and evaluate the design, financial, and construction impacts.";

const NO_BASELINE_REPLY =
  "There's no concept yet to modify — generate an initial design first, then I can adjust it.";

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function estimateThinkingDelay(promptLength) {
  const base = 500;
  const perCharacter = 4;
  const jitter = Math.random() * 300;

  return Math.min(base + promptLength * perCharacter + jitter, 2200);
}

export function joinWithAnd(items) {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;

  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

export function describeCommand(command, entities) {
  switch (command.name) {
    case "Increase Stories": {
      const count = entities.stories ?? 0;
      return `add ${count} ${count === 1 ? "story" : "stories"} to the building`;
    }

    case "Add Parking": {
      const count = entities.parking ?? 0;
      return `add ${count} parking ${count === 1 ? "space" : "spaces"}`;
    }

    case "Optimize ROI":
      return "re-optimize the project for ROI";

    default:
      return command.name.toLowerCase();
  }
}

export function interpretPrompt(promptText) {
  return interpreter.interpret(promptText);
}

/**
 * Mirrors the existing domain commands (IncreaseStoriesCommand, AddParkingCommand,
 * OptimizeROICommand) against the flat project store instead of the Project/Building
 * domain object, so a modification only lands once a concept baseline actually exists —
 * same guard those commands apply (`if (!project.building) return project`).
 */
function applyIntentToProject(intent, project, setBuildingData, setFinancialData) {
  const hasBaseline = Boolean(
    project.floors || project.units || project.squareFeet
  );

  const applied = [];
  const skipped = [];

  for (const command of intent.commands) {
    if (!hasBaseline) {
      skipped.push(command.name);
      continue;
    }

    switch (command.name) {
      case "Increase Stories":
        setBuildingData({ floors: project.floors + intent.entities.stories });
        applied.push(command.name);
        break;

      case "Add Parking":
        setBuildingData({
          parkingSpaces: project.parkingSpaces + intent.entities.parking,
        });
        applied.push(command.name);
        break;

      case "Optimize ROI":
        setFinancialData({ roi: project.roi + 1.5 });
        applied.push(command.name);
        break;

      default:
        skipped.push(command.name);
    }
  }

  return { applied, skipped };
}

/**
 * The single coordinated AI turn: Conversation -> Building -> Executive Intelligence -> Timeline.
 * Called directly (not a hook) so both ConversationPanel and BuildingViewport's prompt
 * bar drive the exact same pipeline instead of duplicating intent logic.
 */
export async function runAIPipeline(promptText) {
  const trimmed = promptText.trim();
  if (!trimmed) return;

  const studio = useStudioStore.getState();
  if (studio.aiRunActive) return;

  useProjectStore.getState().addMessage({
    id: crypto.randomUUID(),
    role: "user",
    content: trimmed,
    timestamp: Date.now(),
  });

  studio.beginAIRun("Reading request", trimmed);

  await wait(estimateThinkingDelay(trimmed.length));

  const result = interpretPrompt(trimmed);
  const intent = result.intent;
  const hasCommands = result.success && intent && intent.commands.length > 0;

  if (!hasCommands) {
    useProjectStore.getState().addMessage({
      id: crypto.randomUUID(),
      role: "assistant",
      content: FALLBACK_REPLY,
      commands: [],
      timestamp: Date.now(),
    });

    useStudioStore.getState().completeAIRun("No design change detected", trimmed);
    return;
  }

  useStudioStore
    .getState()
    .advanceStage(
      "building",
      "Updating building design",
      intent.commands.map((c) => c.name).join(", ")
    );

  await wait(450 + Math.random() * 300);

  const projectBeforeIntelligence = useProjectStore.getState();
  const { applied } = applyIntentToProject(
    intent,
    projectBeforeIntelligence,
    projectBeforeIntelligence.setBuildingData,
    projectBeforeIntelligence.setFinancialData
  );

  useStudioStore
    .getState()
    .advanceStage(
      "intelligence",
      "Recalculating project intelligence",
      applied.length > 0 ? applied.join(", ") : "No baseline to recalculate"
    );

  await wait(400 + Math.random() * 300);

  const actionsDescribed = intent.commands.map((command) =>
    describeCommand(command, intent.entities)
  );

  const replyText =
    applied.length > 0
      ? `Done — I ${joinWithAnd(
          actionsDescribed
        )}. The building and intelligence panels are updated.`
      : NO_BASELINE_REPLY;

  useProjectStore.getState().addMessage({
    id: crypto.randomUUID(),
    role: "assistant",
    content: replyText,
    commands: applied,
    timestamp: Date.now(),
  });

  useStudioStore
    .getState()
    .completeAIRun(applied.length > 0 ? "Design updated" : "No baseline to modify", replyText);

  useStudioStore.getState().pushNotification({
    type: applied.length > 0 ? "success" : "warning",
    message: replyText,
  });
}
