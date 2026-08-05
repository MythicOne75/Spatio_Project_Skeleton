import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronUp, Maximize2, Minimize2 } from "lucide-react";

export default function ExpandableWorkspace({
  title,
  subtitle,
  children,
  expandedContent,
  defaultExpanded = false,
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const prefersReducedMotion = useReducedMotion();
  const contentId = useId();

  useEffect(() => {
    if (!expanded) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") setExpanded(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [expanded]);

  const collapseTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: [0.22, 1, 0.36, 1] };

  return (
    <motion.div
      layout={!prefersReducedMotion}
      transition={collapseTransition}
      className="overflow-hidden rounded-[32px] border border-gray-200 bg-white shadow-sm"
    >
      {/* Executive Summary */}

      <div className="px-8 py-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              {title}
            </h2>

            {subtitle && (
              <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            aria-controls={contentId}
            className="flex shrink-0 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
          >
            {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}

            {expanded ? "Collapse" : "Explore"}

            {expanded ? (
              <ChevronUp size={16} />
            ) : (
              <ChevronDown size={16} />
            )}
          </button>
        </div>

        <div className="mt-8">{children}</div>
      </div>

      {/* Professional Workspace */}

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={contentId}
            layout={!prefersReducedMotion}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={collapseTransition}
            className="border-t border-gray-100 bg-gradient-to-b from-slate-50 to-white"
          >
            <div className="p-10">{expandedContent}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
