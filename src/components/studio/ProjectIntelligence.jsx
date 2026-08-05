import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarClock,
  Check,
  ChevronDown,
  Copy,
  DollarSign,
  Info,
  Landmark,
  LineChart,
  Percent,
  PieChart,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import useProjectStore from "../../store/projectStore";
import useStudioStore from "../../store/studioStore";

const SCHEDULE_SCALE_MONTHS = 36;
const COPY_FEEDBACK_MS = 1500;

const FEASIBILITY_TIERS = [
  { min: 85, label: "Highly Feasible", color: "#22C55E", bg: "#EEFDF4" },
  { min: 65, label: "Feasible", color: "#3A82F7", bg: "#EEF6FF" },
  { min: 45, label: "Marginal", color: "#F59E0B", bg: "#FFF7ED" },
  { min: 0, label: "Not Feasible", color: "#EF4444", bg: "#FEF3F2" },
];

const METRIC_DEFINITIONS = {
  constructionCost:
    "Total estimated hard and soft costs required to build the project.",
  projectValue:
    "Estimated stabilized value of the completed project once leased or sold.",
  revenue: "Projected gross revenue at stabilization.",
  roi: "Return on total invested capital across the hold period.",
  irr: "Internal rate of return, accounting for the timing of cash flows.",
  capRate: "Net operating income expressed as a percentage of project value.",
};

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function getFeasibilityTier(score) {
  return (
    FEASIBILITY_TIERS.find((tier) => score >= tier.min) ??
    FEASIBILITY_TIERS[FEASIBILITY_TIERS.length - 1]
  );
}

function formatCurrencyCompact(value) {
  if (!value) return "--";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatCurrencyWhole(value) {
  if (!value || !Number.isFinite(value)) return "--";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPercent(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(value)) return "--";
  return `${value.toFixed(digits)}%`;
}

function formatMonths(totalMonths) {
  if (!totalMonths) return "--";

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (years === 0) {
    return `${totalMonths} ${totalMonths === 1 ? "month" : "months"}`;
  }

  if (months === 0) {
    return `${years} ${years === 1 ? "year" : "years"}`;
  }

  return `${years}${years === 1 ? "yr" : "yrs"} ${months}mo`;
}

function buildSummaryText(metrics) {
  const lines = ["Project Intelligence Summary"];

  if (metrics.constructionCost) {
    lines.push(`Construction Cost: ${formatCurrencyCompact(metrics.constructionCost)}`);
  }

  if (metrics.projectValue) {
    lines.push(`Project Value: ${formatCurrencyCompact(metrics.projectValue)}`);
  }

  if (metrics.revenue) {
    lines.push(`Projected Revenue: ${formatCurrencyCompact(metrics.revenue)}`);
  }

  if (metrics.roi) lines.push(`ROI: ${formatPercent(metrics.roi)}`);
  if (metrics.irr) lines.push(`IRR: ${formatPercent(metrics.irr)}`);
  if (metrics.capRate) lines.push(`Cap Rate: ${formatPercent(metrics.capRate)}`);

  if (metrics.scheduleMonths) {
    lines.push(`Schedule: ${formatMonths(metrics.scheduleMonths)}`);
  }

  if (metrics.feasibility) {
    lines.push(`Feasibility: ${Math.round(metrics.feasibility)}/100`);
  }

  return lines.join("\n");
}

async function copyToClipboard(text) {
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

function StatCard({ icon, label, value, bg, definition }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{ background: bg }}
          >
            {icon}
          </div>

          <div className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {label}
          </div>
        </div>

        {definition && (
          <span
            title={definition}
            aria-label={definition}
            tabIndex={0}
            className="text-gray-300 outline-none transition hover:text-gray-500 focus-visible:text-gray-500"
          >
            <Info size={14} />
          </span>
        )}
      </div>

      <div className="mt-3 text-2xl font-semibold text-gray-900">{value}</div>
    </div>
  );
}

function FeasibilityGauge({ score, tier }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#F1F5F9" strokeWidth="10" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={tier.color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>

      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-semibold text-gray-900">{Math.round(clamped)}</span>
        <span className="text-[11px] text-gray-400">/ 100</span>
      </div>
    </div>
  );
}

function FeasibilityCard({ score }) {
  const tier = getFeasibilityTier(score);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="flex items-center gap-6">
        <FeasibilityGauge score={score} tier={tier} />

        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-gray-400">
            Feasibility
          </div>

          <div
            className="mt-1.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium"
            style={{ background: tier.bg, color: tier.color }}
          >
            <ShieldCheck size={14} />
            {tier.label}
          </div>

          <p className="mt-2 max-w-[16rem] text-xs text-gray-400">
            Composite score weighing zoning fit, market strength, and projected
            returns.
          </p>
        </div>
      </div>
    </div>
  );
}

function ScheduleCard({ months }) {
  const clamped = Math.max(0, Math.min(months, SCHEDULE_SCALE_MONTHS));
  const percent = (clamped / SCHEDULE_SCALE_MONTHS) * 100;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F7FF]">
          <CalendarClock size={20} className="text-indigo-600" />
        </div>

        <div>
          <div className="text-xs font-medium uppercase tracking-wide text-gray-400">
            Estimated Schedule
          </div>

          <div className="text-2xl font-semibold text-gray-900">
            {formatMonths(months)}
          </div>
        </div>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-indigo-500 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-1.5 text-xs text-gray-400">
        Relative to a {SCHEDULE_SCALE_MONTHS}-month reference timeline
      </div>
    </div>
  );
}

function BreakdownRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2.5 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-800">{value}</span>
    </div>
  );
}

function BreakdownSection({ open, onToggle, rows }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between px-6 py-4 text-sm font-medium text-gray-700"
      >
        Unit Economics
        <ChevronDown
          size={16}
          className={cx("transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <div className="divide-y divide-gray-100 border-t border-gray-100 px-6">
          {rows.map((row) => (
            <BreakdownRow key={row.label} label={row.label} value={row.value} />
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-gray-200 px-6 py-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF6FF]">
        <TrendingUp className="text-[#3A82F7]" size={22} />
      </div>

      <p className="mt-4 text-sm text-gray-500">No financial metrics yet.</p>

      <p className="mt-1 text-xs text-gray-400">
        Describe your project in the chat below to generate cost, revenue, and
        feasibility estimates.
      </p>
    </div>
  );
}

function CopySummaryButton({ onClick, copied, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cx(
        "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition",
        disabled
          ? "cursor-not-allowed text-gray-300"
          : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
      )}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? "Copied" : "Copy summary"}
    </button>
  );
}

export default function ProjectIntelligence() {
  const isUpdating = useStudioStore(
    (state) => state.aiRunActive && state.activeStage === "intelligence"
  );
  const property = useProjectStore((state) => state.property);
  const constructionCost = useProjectStore((state) => state.constructionCost);
  const projectValue = useProjectStore((state) => state.projectValue);
  const revenue = useProjectStore((state) => state.revenue);
  const roi = useProjectStore((state) => state.roi);
  const irr = useProjectStore((state) => state.irr);
  const capRate = useProjectStore((state) => state.capRate);
  const scheduleMonths = useProjectStore((state) => state.scheduleMonths);
  const feasibility = useProjectStore((state) => state.feasibility);
  const units = useProjectStore((state) => state.units);
  const squareFeet = useProjectStore((state) => state.squareFeet);

  const [showBreakdown, setShowBreakdown] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(copyTimeoutRef.current);
  }, []);

  const hasFinancials = Boolean(
    constructionCost || projectValue || revenue || roi
  );

  const breakdownRows = useMemo(() => {
    const rows = [];

    if (units > 0) {
      rows.push({
        label: "Construction Cost / Unit",
        value: constructionCost
          ? formatCurrencyWhole(constructionCost / units)
          : "--",
      });

      rows.push({
        label: "Revenue / Unit",
        value: revenue ? formatCurrencyWhole(revenue / units) : "--",
      });
    }

    if (squareFeet > 0 && constructionCost) {
      rows.push({
        label: "Construction Cost / Sq Ft",
        value: formatCurrencyWhole(constructionCost / squareFeet),
      });
    }

    if (constructionCost && projectValue) {
      const margin = projectValue - constructionCost;
      const marginPercent = (margin / constructionCost) * 100;

      rows.push({
        label: "Development Margin",
        value: `${formatCurrencyCompact(margin)} (${formatPercent(marginPercent)})`,
      });
    }

    return rows;
  }, [constructionCost, projectValue, revenue, units, squareFeet]);

  async function handleCopySummary() {
    const text = buildSummaryText({
      constructionCost,
      projectValue,
      revenue,
      roi,
      irr,
      capRate,
      scheduleMonths,
      feasibility,
    });

    const ok = await copyToClipboard(text);
    if (!ok) return;

    setCopied(true);
    clearTimeout(copyTimeoutRef.current);
    copyTimeoutRef.current = window.setTimeout(
      () => setCopied(false),
      COPY_FEEDBACK_MS
    );
  }

  return (
    <div className="rounded-[32px] border border-gray-200 bg-white p-8 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-semibold">Project Intelligence</h2>
            {isUpdating && (
              <span className="flex items-center gap-1.5 rounded-full bg-[#EEF6FF] px-2.5 py-1 text-[11px] font-medium text-[#3A82F7]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#3A82F7]" />
                Updating
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-gray-500">
            {property?.address
              ? `Live metrics for ${property.address}.`
              : "Live project metrics generated by Spatio."}
          </p>
        </div>

        <CopySummaryButton
          onClick={handleCopySummary}
          copied={copied}
          disabled={!hasFinancials}
        />
      </div>

      {!hasFinancials ? (
        <div className="mt-6">
          <EmptyState />
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              icon={<DollarSign size={18} className="text-red-500" />}
              label="Construction Cost"
              value={formatCurrencyCompact(constructionCost)}
              bg="#FEF3F2"
              definition={METRIC_DEFINITIONS.constructionCost}
            />

            <StatCard
              icon={<Landmark size={18} className="text-[#3A82F7]" />}
              label="Project Value"
              value={formatCurrencyCompact(projectValue)}
              bg="#EEF6FF"
              definition={METRIC_DEFINITIONS.projectValue}
            />

            <StatCard
              icon={<TrendingUp size={18} className="text-green-600" />}
              label="Projected Revenue"
              value={formatCurrencyCompact(revenue)}
              bg="#EEFDF4"
              definition={METRIC_DEFINITIONS.revenue}
            />

            <StatCard
              icon={<Percent size={18} className="text-indigo-600" />}
              label="ROI"
              value={formatPercent(roi)}
              bg="#F5F7FF"
              definition={METRIC_DEFINITIONS.roi}
            />

            <StatCard
              icon={<LineChart size={18} className="text-orange-500" />}
              label="IRR"
              value={formatPercent(irr)}
              bg="#FFF7ED"
              definition={METRIC_DEFINITIONS.irr}
            />

            <StatCard
              icon={<PieChart size={18} className="text-gray-600" />}
              label="Cap Rate"
              value={formatPercent(capRate)}
              bg="#F8F8F8"
              definition={METRIC_DEFINITIONS.capRate}
            />
          </div>

          <FeasibilityCard score={feasibility} />

          <ScheduleCard months={scheduleMonths} />

          {breakdownRows.length > 0 && (
            <BreakdownSection
              open={showBreakdown}
              onToggle={() => setShowBreakdown((value) => !value)}
              rows={breakdownRows}
            />
          )}
        </div>
      )}
    </div>
  );
}
