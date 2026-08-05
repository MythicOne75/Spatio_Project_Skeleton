export default function BuildingViewport() {
  return (
    <div className="flex-1 flex items-center justify-center p-10">

      <div
        className="
          w-full
          max-w-7xl
          h-[600px]
          rounded-[32px]
          border
          border-gray-200
          bg-gradient-to-b
          from-white
          to-gray-50
          shadow-sm
          flex
          items-center
          justify-center
        "
      >

        <div className="text-center">

          <div className="text-3xl font-semibold mb-4">
            Building Concept
          </div>

          <div className="text-gray-400">
            AI generated building will appear here.
          </div>

        </div>

      </div>

    </div>
  );
}