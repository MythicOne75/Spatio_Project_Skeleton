import { Ear, Loader2, MessageCircle } from "lucide-react";
import useStudioStore, {
  STAGE_LABELS,
  getLivingIntelligenceMode,
} from "../../../store/studioStore";

const MODE_ICONS = {
  listening: Ear,
  thinking: Loader2,
  speaking: MessageCircle,
};

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function AIStatusBadge() {
  const aiRunActive = useStudioStore((state) => state.aiRunActive);
  const activeStage = useStudioStore((state) => state.activeStage);
  const isTyping = useStudioStore((state) => state.isTyping);

  const mode = getLivingIntelligenceMode({ aiRunActive, activeStage, isTyping });
  const Icon = MODE_ICONS[mode];
  const isActive = aiRunActive || mode === "listening";

  const label = aiRunActive
    ? `${STAGE_LABELS[activeStage] ?? "Working"}…`
    : mode === "listening"
    ? "Listening…"
    : "Idle";

  return (
    <div
      className={cx(
        "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
        isActive
          ? "border-[#A8C6FF] bg-[#EEF6FF] text-[#3A82F7]"
          : "border-gray-200 bg-white text-gray-400"
      )}
    >
      {Icon && <Icon size={13} className={mode === "thinking" ? "animate-spin" : ""} />}

      <span
        className={cx(
          "h-2 w-2 rounded-full",
          isActive ? "animate-pulse bg-[#3A82F7]" : "bg-gray-300"
        )}
      />

      {label}
    </div>
  );
}
