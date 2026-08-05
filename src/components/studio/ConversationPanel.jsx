export default function ConversationPanel() {
  return (
    <div className="border-t border-gray-100 bg-white">

      <div className="max-w-6xl mx-auto p-8">

        <input
          placeholder="Describe your vision..."
          className="
            w-full
            rounded-3xl
            border
            border-gray-200
            px-8
            py-6
            text-lg
            outline-none
            focus:border-[#A8C6FF]
            focus:ring-4
            focus:ring-[#EEF6FF]
          "
        />

      </div>

    </div>
  );
}