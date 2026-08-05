import { DollarSign, FileCheck, HardHat, Landmark } from "lucide-react";
import useProjectStore from "../../store/projectStore";
import useStudioStore from "../../store/studioStore";
import ExpandableWorkspace, {
  ExpandableWorkspaceGroup,
  MetricRow,
  Section,
} from "../workspace/ExpandableWorkspace";

function formatCurrencyCompact(value) {
  if (!value) return "--";

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatPercent(value, digits = 1) {
  if (!value) return "--";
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

function UpdatingBadge({ isUpdating }) {
  if (!isUpdating) return null;

  return (
    <>
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#3A82F7]" />
      Updating
    </>
  );
}

function SummaryValue({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF6FF] text-[#3A82F7]">
          <Icon size={18} />
        </div>

        <div className="text-xs font-medium uppercase tracking-wide text-gray-400">
          {label}
        </div>
      </div>

      <div className="text-2xl font-semibold text-gray-900">{value}</div>
    </div>
  );
}

export default function ProjectIntelligence() {
  const constructionCost = useProjectStore((state) => state.constructionCost);
  const projectValue = useProjectStore((state) => state.projectValue);
  const revenue = useProjectStore((state) => state.revenue);
  const roi = useProjectStore((state) => state.roi);
  const irr = useProjectStore((state) => state.irr);
  const capRate = useProjectStore((state) => state.capRate);
  const scheduleMonths = useProjectStore((state) => state.scheduleMonths);
  const feasibility = useProjectStore((state) => state.feasibility);
  const permitReadiness = useProjectStore((state) => state.permitReadiness);

  const isUpdating = useStudioStore(
    (state) => state.aiRunActive && state.activeStage === "intelligence"
  );

  const hasFinancials = Boolean(
    constructionCost || projectValue || revenue || roi
  );
  const hasConstruction = Boolean(constructionCost || scheduleMonths);
  const hasPermitData = Boolean(permitReadiness);
  const hasExecutiveSummary = Boolean(feasibility);

  const financialSummaryText = hasFinancials
    ? [
        "Financial Intelligence",
        `Construction Cost: ${formatCurrencyCompact(constructionCost)}`,
        `Project Value: ${formatCurrencyCompact(projectValue)}`,
        `Projected Revenue: ${formatCurrencyCompact(revenue)}`,
        `ROI: ${formatPercent(roi)}`,
        `IRR: ${formatPercent(irr)}`,
        `Cap Rate: ${formatPercent(capRate)}`,
      ].join("\n")
    : null;

  return (
    <ExpandableWorkspaceGroup allowMultiple>
      <ExpandableWorkspace
        id="financial"
        icon={<DollarSign size={18} />}
        title="Financial Intelligence"
        subtitle="Return, valuation, and cash flow"
        badge={<UpdatingBadge isUpdating={isUpdating} />}
        persistKey="li-financial"
        copyText={financialSummaryText}
        copyLabel="Copy summary"
        expandedContent={
          hasFinancials ? (
            <Section title="Financial Detail">
              <MetricRow
                label="Construction Cost"
                value={formatCurrencyCompact(constructionCost)}
              />
              <MetricRow
                label="Project Value"
                value={formatCurrencyCompact(projectValue)}
              />
              <MetricRow
                label="Projected Revenue"
                value={formatCurrencyCompact(revenue)}
              />
              <MetricRow label="ROI" value={formatPercent(roi)} />
              <MetricRow label="IRR" value={formatPercent(irr)} />
              <MetricRow label="Cap Rate" value={formatPercent(capRate)} />
            </Section>
          ) : null
        }
        emptyState={
          <p className="text-center text-sm text-gray-400">
            Describe your project in chat to generate a financial model.
          </p>
        }
      >
        <SummaryValue icon={DollarSign} label="ROI" value={formatPercent(roi)} />
      </ExpandableWorkspace>

      <ExpandableWorkspace
        id="construction"
        icon={<HardHat size={18} />}
        title="Construction Intelligence"
        subtitle="Cost and schedule"
        persistKey="li-construction"
        expandedContent={
          hasConstruction ? (
            <Section title="Construction Detail">
              <MetricRow
                label="Construction Cost"
                value={formatCurrencyCompact(constructionCost)}
              />
              <MetricRow
                label="Estimated Schedule"
                value={formatMonths(scheduleMonths)}
              />
            </Section>
          ) : null
        }
        emptyState={
          <p className="text-center text-sm text-gray-400">
            No construction estimate yet.
          </p>
        }
      >
        <SummaryValue
          icon={HardHat}
          label="Construction Cost"
          value={formatCurrencyCompact(constructionCost)}
        />
      </ExpandableWorkspace>

      <ExpandableWorkspace
        id="permit"
        icon={<FileCheck size={18} />}
        title="Permit Readiness"
        subtitle="Zoning and approval status"
        persistKey="li-permit"
        expandedContent={null}
        emptyState={
          <p className="text-center text-sm text-gray-400">
            Coming soon — permit tracking isn't wired up yet.
          </p>
        }
      >
        <SummaryValue
          icon={FileCheck}
          label="Readiness"
          value={hasPermitData ? `${Math.round(permitReadiness)}%` : "--"}
        />
      </ExpandableWorkspace>

      <ExpandableWorkspace
        id="executive"
        icon={<Landmark size={18} />}
        title="Executive Intelligence"
        subtitle="Overall development verdict"
        persistKey="li-executive"
        defaultExpanded
        expandedContent={
          hasExecutiveSummary ? (
            <Section title="Executive Summary">
              <MetricRow label="Feasibility" value={`${Math.round(feasibility)}/100`} />
              <MetricRow label="ROI" value={formatPercent(roi)} />
              <MetricRow label="Schedule" value={formatMonths(scheduleMonths)} />
            </Section>
          ) : null
        }
        emptyState={
          <p className="text-center text-sm text-gray-400">
            Describe your project in chat to generate an executive summary.
          </p>
        }
      >
        <SummaryValue
          icon={Landmark}
          label="Feasibility"
          value={hasExecutiveSummary ? `${Math.round(feasibility)}/100` : "--"}
        />
      </ExpandableWorkspace>
    </ExpandableWorkspaceGroup>
  );
}
