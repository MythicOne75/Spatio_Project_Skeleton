import { Maximize2, Minimize2 } from "lucide-react";

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

const MODE_RING_CLASS = {
  listening: "ring-[#A8C6FF]",
  thinking: "ring-[#3A82F7]",
  speaking: "ring-[#3A82F7]",
};

export default function PanelFrame({
  label,
  shortcutHint,
  isActiveStage,
  mode,
  isMaximized,
  onToggleMaximize,
  children,
}) {
  const ringColorClass = MODE_RING_CLASS[mode] ?? "ring-[#A8C6FF]";

  return (
    <div
      className={cx(
        "flex h-full min-w-0 flex-col rounded-[36px] transition-shadow duration-300",
        isActiveStage && cx("ring-2 ring-offset-4 ring-offset-[#F8FAFC]", ringColorClass)
      )}
    >
      <div className="mb-3 flex shrink-0 items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {label}
          </span>

          {isActiveStage && (
            <span
              className={cx(
                "h-1.5 w-1.5 animate-pulse rounded-full",
                mode === "listening" ? "bg-[#A8C6FF]" : "bg-[#3A82F7]"
              )}
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <kbd className="hidden rounded-md border border-gray-200 bg-white px-1.5 py-0.5 text-[10px] text-gray-400 sm:inline-block">
            {shortcutHint}
          </kbd>

          <button
            type="button"
            onClick={onToggleMaximize}
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-white hover:text-gray-600"
            aria-label={isMaximized ? "Restore panel" : "Maximize panel"}
          >
            {isMaximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
