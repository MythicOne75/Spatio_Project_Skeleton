import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Maximize2,
  Minimize2,
} from "lucide-react";

const STORAGE_PREFIX = "spatio.workspace.expanded.";
const COPY_FEEDBACK_MS = 1500;
const SCROLL_TOP_THRESHOLD = 240;

const VARIANTS = {
  default: {
    container: "border border-gray-200 bg-white shadow-sm",
    header: "px-8 py-7",
    expandedWrap: "border-t border-gray-100 bg-gradient-to-b from-slate-50 to-white",
    expandedInner: "p-10",
  },
  compact: {
    container: "border border-gray-200 bg-white shadow-sm",
    header: "px-6 py-5",
    expandedWrap: "border-t border-gray-100 bg-gradient-to-b from-slate-50 to-white",
    expandedInner: "p-6",
  },
  ghost: {
    container: "border border-transparent bg-transparent",
    header: "px-1 py-3",
    expandedWrap: "border-t border-gray-100",
    expandedInner: "py-6",
  },
};

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function loadPersistedExpanded(persistKey, fallback) {
  if (!persistKey) return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + persistKey);
    return raw === null ? fallback : raw === "true";
  } catch {
    return fallback;
  }
}

function savePersistedExpanded(persistKey, value) {
  if (!persistKey) return;

  try {
    window.localStorage.setItem(STORAGE_PREFIX + persistKey, String(value));
  } catch {
    // Storage unavailable (private browsing, quota) — falls back to in-memory only.
  }
}

export async function copyWorkspaceText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    document.execCommand("copy");
    return true;
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

const WorkspaceGroupContext = createContext(null);

/**
 * Coordinates a set of ExpandableWorkspace panels. By default only one is
 * expanded at a time (accordion behavior); pass `allowMultiple` to let
 * several stay open together. Children opt in by passing a matching `id`
 * prop to ExpandableWorkspace instead of managing their own local state.
 */
export function ExpandableWorkspaceGroup({
  children,
  defaultActiveId = null,
  allowMultiple = false,
}) {
  const [activeIds, setActiveIds] = useState(
    () => new Set(defaultActiveId ? [defaultActiveId] : [])
  );

  const api = useMemo(
    () => ({
      allowMultiple,
      isActive: (id) => activeIds.has(id),
      setActive: (id, next) => {
        setActiveIds((prev) => {
          const nextSet = allowMultiple ? new Set(prev) : new Set();
          if (next) nextSet.add(id);
          else nextSet.delete(id);
          return nextSet;
        });
      },
      expandAll: (ids) => setActiveIds(new Set(ids)),
      collapseAll: () => setActiveIds(new Set()),
    }),
    [activeIds, allowMultiple]
  );

  return (
    <WorkspaceGroupContext.Provider value={api}>
      <div className="space-y-4">{children}</div>
    </WorkspaceGroupContext.Provider>
  );
}

export function useWorkspaceGroup() {
  return useContext(WorkspaceGroupContext);
}

function useExpandableState({
  id,
  expanded: controlledExpanded,
  onExpandedChange,
  defaultExpanded,
  persistKey,
}) {
  const group = useContext(WorkspaceGroupContext);
  const isGrouped = Boolean(group) && Boolean(id);
  const isControlled = controlledExpanded !== undefined;

  const [localExpanded, setLocalExpanded] = useState(() =>
    loadPersistedExpanded(persistKey, defaultExpanded)
  );

  const expanded = isControlled
    ? controlledExpanded
    : isGrouped
    ? group.isActive(id)
    : localExpanded;

  function setExpanded(next) {
    if (isGrouped) {
      group.setActive(id, next);
      return;
    }

    if (isControlled) {
      onExpandedChange?.(next);
      return;
    }

    setLocalExpanded(next);
    savePersistedExpanded(persistKey, next);
  }

  return [expanded, setExpanded];
}

function Badge({ children }) {
  if (!children) return null;

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF6FF] px-2.5 py-1 text-[11px] font-medium text-[#3A82F7]">
      {children}
    </span>
  );
}

function LoadingRows({ rows }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-4 animate-pulse rounded-full bg-gray-100"
          style={{ width: `${85 - index * 12}%` }}
        />
      ))}
    </div>
  );
}

function DefaultEmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-gray-200 px-6 py-10 text-center text-sm text-gray-400">
      Nothing to show here yet.
    </div>
  );
}

/**
 * A titled block for structuring content passed as `expandedContent`.
 * Stacks with a divider between sections automatically via `last:` utilities.
 */
export function Section({ title, description, actions, children }) {
  return (
    <div className="border-b border-gray-100 pb-8 last:border-b-0 last:pb-0">
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            {title && (
              <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                {title}
              </h3>
            )}

            {description && (
              <p className="mt-1 text-sm text-gray-400">{description}</p>
            )}
          </div>

          {actions}
        </div>
      )}

      {children}
    </div>
  );
}

export function Divider() {
  return <div className="my-8 h-px bg-gray-100" />;
}

export function MetricRow({ label, value, hint }) {
  return (
    <div className="flex items-center justify-between py-2 text-sm">
      <div>
        <div className="text-gray-500">{label}</div>
        {hint && <div className="text-xs text-gray-400">{hint}</div>}
      </div>

      <div className="font-medium text-gray-900">{value}</div>
    </div>
  );
}

function CopyButton({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  async function handleClick() {
    const ok = await copyWorkspaceText(text);
    if (!ok) return;

    setCopied(true);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-slate-500 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? "Copied" : label}
    </button>
  );
}

function ToggleButton({ expanded, onClick, id }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      aria-controls={id}
      className="flex shrink-0 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
    >
      {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
      {expanded ? "Collapse" : "Explore"}
      {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
    </button>
  );
}

function ScrollToTopButton({ visible, onClick }) {
  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-medium text-slate-500 shadow-md ring-1 ring-gray-200 transition hover:bg-gray-50"
    >
      <ArrowUp size={14} />
      Top
    </button>
  );
}

export default function ExpandableWorkspace({
  id,
  title,
  subtitle,
  icon,
  badge,
  actions,
  children,
  expandedContent,
  footer,
  emptyState,
  isLoading = false,
  loadingRows = 3,
  defaultExpanded = false,
  expanded: controlledExpanded,
  onExpandedChange,
  onToggle,
  persistKey,
  copyText,
  copyLabel,
  variant = "default",
  autoFocusOnExpand = false,
  maxContentHeight = "70vh",
}) {
  const [expanded, setExpanded] = useExpandableState({
    id,
    expanded: controlledExpanded,
    onExpandedChange,
    defaultExpanded,
    persistKey,
  });

  const prefersReducedMotion = useReducedMotion();
  const contentId = useId();
  const expandedRegionRef = useRef(null);
  const scrollRef = useRef(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const styles = VARIANTS[variant] ?? VARIANTS.default;

  function handleToggle(next) {
    setExpanded(next);
    onToggle?.(next);
  }

  useEffect(() => {
    if (!expanded) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") handleToggle(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded]);

  useEffect(() => {
    if (!expanded) {
      setShowScrollTop(false);
      return;
    }

    if (!autoFocusOnExpand) return;

    const el = expandedRegionRef.current;
    if (!el) return;

    const focusable = el.querySelector(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    focusable?.focus();
  }, [expanded, autoFocusOnExpand]);

  function handleContentScroll() {
    const el = scrollRef.current;
    if (!el) return;
    setShowScrollTop(el.scrollTop > SCROLL_TOP_THRESHOLD);
  }

  function scrollContentToTop() {
    scrollRef.current?.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  const collapseTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: [0.22, 1, 0.36, 1] };

  const hasExpandedBody =
    isLoading || Boolean(expandedContent) || Boolean(emptyState);

  return (
    <motion.div
      layout={!prefersReducedMotion}
      transition={collapseTransition}
      className={cx("overflow-hidden rounded-[32px]", styles.container)}
    >
      {/* Executive Summary */}

      <div className={styles.header}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {icon && (
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF6FF] text-[#3A82F7]">
                {icon}
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                  {title}
                </h2>

                <Badge>{badge}</Badge>
              </div>

              {subtitle && (
                <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {copyText && <CopyButton text={copyText} label={copyLabel} />}
            {actions}

            <ToggleButton
              expanded={expanded}
              onClick={() => handleToggle(!expanded)}
              id={contentId}
            />
          </div>
        </div>

        <div className="mt-8">{children}</div>
      </div>

      {/* Professional Workspace */}

      <AnimatePresence initial={false}>
        {expanded && hasExpandedBody && (
          <motion.div
            id={contentId}
            ref={expandedRegionRef}
            layout={!prefersReducedMotion}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={collapseTransition}
            className={styles.expandedWrap}
          >
            <div className="relative">
              <div
                ref={scrollRef}
                onScroll={handleContentScroll}
                style={{ maxHeight: maxContentHeight }}
                className={cx("overflow-y-auto", styles.expandedInner)}
              >
                {isLoading ? (
                  <LoadingRows rows={loadingRows} />
                ) : (
                  expandedContent ?? emptyState ?? <DefaultEmptyState />
                )}
              </div>

              <ScrollToTopButton
                visible={showScrollTop}
                onClick={scrollContentToTop}
              />
            </div>

            {footer && (
              <div className="border-t border-gray-100 px-10 py-5">{footer}</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
