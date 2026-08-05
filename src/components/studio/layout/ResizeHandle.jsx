import { GripVertical } from "lucide-react";

export default function ResizeHandle({ onMouseDown, onDoubleClick, label }) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
      className="group relative z-10 flex w-3 shrink-0 cursor-col-resize items-center justify-center"
    >
      <div className="h-full w-px bg-gray-200 transition-colors group-hover:bg-[#A8C6FF]" />

      <div className="absolute flex h-10 w-5 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-300 opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
        <GripVertical size={12} />
      </div>
    </div>
  );
}
