export default function ProjectIntelligence() {
  return (
    <div className="border-t border-gray-100 bg-gray-50">

      <div className="max-w-7xl mx-auto py-8 grid grid-cols-4 gap-6">

        <Card title="Construction Cost" value="$24.8M" />

        <Card title="Estimated ROI" value="22.4%" />

        <Card title="Schedule" value="17 Months" />

        <Card title="Feasibility" value="94%" />

      </div>

    </div>
  );
}

function Card({ title, value }) {
  return (
    <div className="rounded-3xl bg-white border border-gray-200 p-6">

      <div className="text-sm text-gray-400 mb-3">
        {title}
      </div>

      <div className="text-3xl font-semibold">
        {value}
      </div>

    </div>
  );
}