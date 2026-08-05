import { useEffect, useRef, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Circle,
  Layers3,
  Loader2,
  RotateCcw,
  Search,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import useProjectStore from "../../store/projectStore";
import useStudioStore from "../../store/studioStore";
import { runAIPipeline } from "../../application/orchestration/runAIPipeline";

const LAYERS = [
  "Parcel",
  "Zoning",
  "Flood",
  "Utilities",
  "Roads",
  "Buildings",
  "Shadow Study",
];

const TOOLBAR_ITEMS = ["Concept", "Parcel", "Massing", "Context", "Render", "Export"];

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function ChecklistItem({ label, done }) {
  return (
    <div className="flex items-center gap-3">
      {done ? (
        <CheckCircle2 size={18} className="text-emerald-500" />
      ) : (
        <Circle size={18} className="text-slate-300" />
      )}
      <span className={done ? "text-slate-700" : "text-slate-400"}>{label}</span>
    </div>
  );
}

export default function BuildingViewport() {
  const property = useProjectStore((state) => state.property);
  const floors = useProjectStore((state) => state.floors);
  const units = useProjectStore((state) => state.units);
  const squareFeet = useProjectStore((state) => state.squareFeet);
  const parkingSpaces = useProjectStore((state) => state.parkingSpaces);
  const roi = useProjectStore((state) => state.roi);
  const feasibility = useProjectStore((state) => state.feasibility);

  const aiRunActive = useStudioStore((state) => state.aiRunActive);
  const activeStage = useStudioStore((state) => state.activeStage);
  const setTyping = useStudioStore((state) => state.setTyping);

  const [prompt, setPrompt] = useState("");
  const typingTimeoutRef = useRef(null);

  const hasBaseline = Boolean(floors || units || squareFeet);
  const isUpdatingBuilding = aiRunActive && activeStage === "building";

  useEffect(() => {
    return () => {
      clearTimeout(typingTimeoutRef.current);
      setTyping(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || aiRunActive) return;

    clearTimeout(typingTimeoutRef.current);
    setTyping(false);
    setPrompt("");
    runAIPipeline(trimmed);
  }

  function handlePromptChange(e) {
    setPrompt(e.target.value);
    setTyping(true);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => setTyping(false), 1500);
  }

  function handleFocus() {
    setTyping(true);
  }

  function handleBlur() {
    clearTimeout(typingTimeoutRef.current);
    setTyping(false);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="relative flex-1 overflow-hidden rounded-[36px] border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-slate-100 shadow-xl">
        <div className="absolute -left-40 -top-40 h-[600px] w-[600px] rounded-full bg-blue-300 opacity-20 blur-[180px]" />
        <div className="absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-cyan-300 opacity-20 blur-[180px]" />

        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(#E5E7EB 1px, transparent 1px),linear-gradient(90deg,#E5E7EB 1px,transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="absolute left-1/2 top-6 z-30 -translate-x-1/2">
          <div className="flex gap-2 rounded-2xl border border-slate-200 bg-white/90 px-3 py-2 shadow-xl backdrop-blur-xl">
            {TOOLBAR_ITEMS.map((item) => (
              <button
                key={item}
                type="button"
                className="rounded-xl px-4 py-2 text-sm font-medium transition hover:bg-slate-100"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="absolute left-6 top-24 w-72 rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl backdrop-blur">
          <div className="text-xs uppercase tracking-widest text-slate-400">
            Project
          </div>

          <h2 className="mt-2 text-2xl font-bold">
            {property?.address || "New Project"}
          </h2>

          <p className="mt-4 text-sm text-slate-500">
            {hasBaseline
              ? `${floors} ${floors === 1 ? "floor" : "floors"} · ${units} units · ${squareFeet.toLocaleString()} sq ft`
              : "Enter an address and generate an intelligent concept proposal."}
          </p>
        </div>

        <div className="absolute right-6 top-24 w-72 rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl backdrop-blur">
          <h3 className="text-lg font-semibold">AI Status</h3>

          <div className="mt-6 space-y-4">
            <ChecklistItem label="Property Analyzed" done={Boolean(property)} />
            <ChecklistItem label="Zoning Verified" done={Boolean(property?.zoning)} />
            <ChecklistItem label="Design Generated" done={hasBaseline} />
            <ChecklistItem
              label="Financials Modeled"
              done={Boolean(roi) || Boolean(feasibility)}
            />
          </div>

          {Boolean(feasibility) && (
            <div className="mt-8">
              <div className="flex justify-between text-sm">
                <span>Feasibility</span>
                <strong>{Math.round(feasibility)}%</strong>
              </div>

              <div className="mt-2 h-2 rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all"
                  style={{ width: `${Math.min(100, Math.max(0, feasibility))}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center px-8">
          {isUpdatingBuilding ? (
            <>
              <Loader2 size={72} className="animate-spin text-blue-500" />
              <h1 className="mt-8 text-3xl font-bold text-slate-900">
                Updating the Design
              </h1>
              <p className="mt-3 max-w-md text-center text-slate-500">
                Applying your latest request to the building program.
              </p>
            </>
          ) : hasBaseline ? (
            <>
              <div className="flex h-40 w-40 items-center justify-center rounded-[32px] border border-blue-200 bg-blue-50">
                <Building2 size={64} className="text-blue-500" />
              </div>

              <h1 className="mt-8 text-3xl font-bold text-slate-900">
                {floors} {floors === 1 ? "Story" : "Stories"}
              </h1>

              <div className="mt-4 flex flex-wrap justify-center gap-6 text-sm text-slate-500">
                <span>{units} units</span>
                <span>{squareFeet.toLocaleString()} sq ft</span>
                <span>{parkingSpaces} parking spaces</span>
              </div>

              <p className="mt-4 max-w-md text-center text-sm text-slate-400">
                Ask the AI in chat to adjust stories, parking, or ROI — this
                workspace updates live.
              </p>
            </>
          ) : (
            <>
              <div className="rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 p-8 shadow-2xl">
                <Sparkles size={56} className="text-white" />
              </div>

              <h1 className="mt-10 text-4xl font-bold tracking-tight text-slate-900">
                Ready to Design
              </h1>

              <p className="mt-5 max-w-xl text-center text-lg text-slate-500">
                Describe your development below and the building, project
                intelligence, and timeline panels will update together.
              </p>
            </>
          )}
        </div>

        {Boolean(roi) && !isUpdatingBuilding && (
          <div className="absolute bottom-24 left-6 rounded-3xl bg-gradient-to-r from-blue-500 to-cyan-500 px-8 py-6 text-white shadow-2xl">
            <div className="text-xs uppercase tracking-wider opacity-70">
              Development Opportunity
            </div>

            <div className="mt-2 text-5xl font-bold">{roi.toFixed(1)}% ROI</div>

            <div className="mt-2 text-blue-100">From Executive Intelligence</div>
          </div>
        )}

        <div className="absolute bottom-24 right-6 w-64 rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-xl backdrop-blur">
          <div className="flex items-center gap-2 font-semibold">
            <Layers3 size={18} />
            Layers
          </div>

          <div className="mt-5 space-y-3">
            {LAYERS.map((layer) => (
              <label
                key={layer}
                className="flex items-center justify-between text-sm"
              >
                {layer}
                <input type="checkbox" defaultChecked />
              </label>
            ))}
          </div>
        </div>

        <div className="absolute bottom-24 right-[310px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <button type="button" className="block p-3 hover:bg-slate-100">
            <ZoomIn size={18} />
          </button>
          <button type="button" className="block border-t p-3 hover:bg-slate-100">
            <ZoomOut size={18} />
          </button>
          <button type="button" className="block border-t p-3 hover:bg-slate-100">
            <RotateCcw size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="absolute bottom-6 left-1/2 w-[900px] max-w-[calc(100%-3rem)] -translate-x-1/2"
        >
          <div
            className={cx(
              "flex overflow-hidden rounded-2xl border bg-white shadow-2xl transition",
              aiRunActive ? "border-slate-100 opacity-70" : "border-slate-200"
            )}
          >
            <input
              value={prompt}
              onChange={handlePromptChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              placeholder="Describe your development..."
              disabled={aiRunActive}
              className="flex-1 px-6 py-5 text-lg outline-none disabled:cursor-not-allowed"
            />

            <button
              type="submit"
              disabled={aiRunActive || !prompt.trim()}
              className="flex items-center gap-2 bg-blue-500 px-8 font-semibold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {aiRunActive ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Search size={18} />
              )}
              Generate
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
