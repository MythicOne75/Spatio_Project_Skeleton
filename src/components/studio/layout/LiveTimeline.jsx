import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  CheckCircle2,
  MessageSquare,
  TrendingUp,
  XCircle,
} from "lucide-react";
import useStudioStore from "../../../store/studioStore";

const STAGE_ICONS = {
  conversation: MessageSquare,
  building: Building2,
  intelligence: TrendingUp,
  timeline: CheckCircle2,
};

const VISIBLE_COUNT = 20;

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function formatClock(timestamp) {
  return new Date(timestamp).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function TimelineEntry({ event }) {
  const Icon =
    event.status === "error" ? XCircle : STAGE_ICONS[event.stage] ?? MessageSquare;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      title={event.detail ?? undefined}
      className={cx(
        "flex shrink-0 items-center gap-2.5 rounded-full border px-4 py-2 text-xs",
        event.status === "active" &&
          "border-[#A8C6FF] bg-[#EEF6FF] text-[#3A82F7]",
        event.status === "done" && "border-gray-200 bg-gray-50 text-gray-500",
        event.status === "error" && "border-red-200 bg-red-50 text-red-500"
      )}
    >
      <Icon
        size={14}
        className={event.status === "active" ? "animate-pulse" : ""}
      />
      <span className="font-medium">{event.label}</span>
      <span className="text-[10px] text-gray-400">
        {formatClock(event.timestamp)}
      </span>
    </motion.div>
  );
}

export default function LiveTimeline() {
  const timeline = useStudioStore((state) => state.timeline);
  const visible = timeline.slice(-VISIBLE_COUNT);

  return (
    <div className="flex h-full items-center gap-3 overflow-x-auto px-8">
      {visible.length === 0 ? (
        <span className="text-sm text-gray-400">
          Live AI activity will appear here once you describe a project.
        </span>
      ) : (
        <AnimatePresence initial={false}>
          {visible.map((event) => (
            <TimelineEntry key={event.id} event={event} />
          ))}
        </AnimatePresence>
      )}
    </div>
  );
}
