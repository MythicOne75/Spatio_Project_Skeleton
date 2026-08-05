import {
  Building2,
  DollarSign,
  FileCheck,
  HardHat,
  Landmark,
} from "lucide-react";

import useProjectStore from "../../store/projectStore";
import ExecutiveSummaryCard from "./intelligence/ExecutiveSummaryCard";

const SUMMARY_CARDS = [
  {
    id: "development",
    title: "Development Intelligence",
    value: "95",
    recommendation: "Proceed with Development",
    confidence: 96,
    color: "emerald",
    icon: Building2,
  },
  {
    id: "financial",
    title: "Financial Intelligence",
    recommendation: "Strong Investment Opportunity",
    confidence: 94,
    color: "blue",
    icon: DollarSign,
  },
  {
    id: "construction",
    title: "Construction Intelligence",
    value: "$42.6M",
    recommendation: "Budget is Within Market Range",
    confidence: 91,
    color: "amber",
    icon: HardHat,
  },
  {
    id: "permits",
    title: "Permit Readiness",
    value: "82%",
    recommendation: "Preliminary Approval Expected",
    confidence: 89,
    color: "blue",
    icon: FileCheck,
  },
  {
    id: "investment",
    title: "Investment Intelligence",
    value: "A",
    recommendation: "Excellent Long-Term Hold",
    confidence: 93,
    color: "emerald",
    icon: Landmark,
  },
];

export default function ProjectIntelligence() {
  const roi = useProjectStore((state) => state.roi);
  const roiValue = roi ? `${roi.toFixed(1)}% ROI` : "--";

  const cards = SUMMARY_CARDS.map((card) =>
    card.id === "financial" ? { ...card, value: roiValue } : card
  );

  return (
    <div className="space-y-6">
      {cards.map((card) => (
        <ExecutiveSummaryCard key={card.id} {...card} />
      ))}
    </div>
  );
}
