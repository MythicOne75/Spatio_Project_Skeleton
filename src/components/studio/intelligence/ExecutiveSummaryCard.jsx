import { ArrowRight, TrendingUp } from "lucide-react";

const COLORS = {
  blue: {
    bg: "from-[#F5FAFF] to-white",
    accent: "text-[#3A82F7]",
    button: "bg-[#3A82F7] hover:bg-[#2563EB] text-white",
  },

  emerald: {
    bg: "from-[#F4FFF8] to-white",
    accent: "text-emerald-600",
    button: "bg-emerald-500 hover:bg-emerald-600 text-white",
  },

  amber: {
    bg: "from-[#FFFDF5] to-white",
    accent: "text-amber-600",
    button: "bg-amber-500 hover:bg-amber-600 text-white",
  },
};

export default function ExecutiveSummaryCard({
  title,
  value,
  confidence,
  recommendation,
  color = "blue",
  icon: Icon = TrendingUp,
  onExplore,
}) {
  const style = COLORS[color] ?? COLORS.blue;
  const hasConfidence = typeof confidence === "number" && Number.isFinite(confidence);

  return (
    <div
      className={`rounded-[28px] border border-gray-200 bg-gradient-to-br ${style.bg} p-8 shadow-sm`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm uppercase tracking-[0.18em] text-gray-400">
            {title}
          </div>

          <div className="mt-4 text-5xl font-bold tracking-tight text-slate-900">
            {value}
          </div>
        </div>

        <div className="rounded-full bg-white p-4 shadow-md">
          <Icon className={style.accent} size={28} />
        </div>
      </div>

      {recommendation && (
        <div className="mt-8 rounded-2xl bg-white/70 p-5">
          <div className="text-xs uppercase tracking-wider text-gray-400">
            Recommendation
          </div>

          <div className="mt-2 text-lg font-semibold text-slate-800">
            {recommendation}
          </div>

          {hasConfidence && (
            <div className="mt-3 text-sm text-gray-500">
              Confidence:{" "}
              <span className="font-semibold text-slate-700">
                {Math.round(confidence)}%
              </span>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onExplore}
        className={`mt-8 flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold transition ${style.button}`}
      >
        Explore Workspace
        <ArrowRight size={18} />
      </button>
    </div>
  );
}
