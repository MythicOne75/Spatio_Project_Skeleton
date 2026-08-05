import useStudioStore, { STAGE_LABELS } from "../../../store/studioStore";

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function AIStatusBadge() {
  const aiRunActive = useStudioStore((state) => state.aiRunActive);
  const activeStage = useStudioStore((state) => state.activeStage);

  const label = aiRunActive
    ? `${STAGE_LABELS[activeStage] ?? "Working"}…`
    : "Idle";

  return (
    <div
      className={cx(
        "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
        aiRunActive
          ? "border-[#A8C6FF] bg-[#EEF6FF] text-[#3A82F7]"
          : "border-gray-200 bg-white text-gray-400"
      )}
    >
      <span
        className={cx(
          "h-2 w-2 rounded-full",
          aiRunActive ? "animate-pulse bg-[#3A82F7]" : "bg-gray-300"
        )}
      />
      {label}
    </div>
  );
}
