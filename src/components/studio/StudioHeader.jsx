import { Monitor } from "lucide-react";
import useProjectStore from "../../store/projectStore";
import AIStatusBadge from "./intelligence/AIStatusBadge";

export default function StudioHeader() {

  const property = useProjectStore((state) => state.property);

  return (

    <header className="h-20 border-b border-gray-200 bg-white">

      <div className="max-w-[1900px] mx-auto h-full flex items-center justify-between px-8">

        <div>

          <div className="text-xs uppercase text-gray-400">

            Project

          </div>

          <div className="text-xl font-semibold">

            {property?.address || "New Project"}

          </div>

        </div>

        <div className="flex items-center gap-4">

          <AIStatusBadge />

          <button
            type="button"
            disabled
            title="Multi-monitor mode — coming soon"
            className="flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-300 cursor-not-allowed"
          >
            <Monitor size={16} />
          </button>

          <button className="rounded-full border border-gray-200 px-5 py-2 hover:bg-gray-50">

            Save

          </button>

          <button className="rounded-full bg-[#A8C6FF] text-white px-6 py-2">

            Generate Design

          </button>

        </div>

      </div>

    </header>

  );

}