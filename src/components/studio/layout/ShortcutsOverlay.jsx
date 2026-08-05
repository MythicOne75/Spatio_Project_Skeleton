import { AnimatePresence, motion } from "framer-motion";
import { Keyboard, X } from "lucide-react";

const SHORTCUTS = [
  { keys: ["⌘", "1"], description: "Focus / maximize Conversation" },
  { keys: ["⌘", "2"], description: "Focus / maximize Building Workspace" },
  { keys: ["⌘", "3"], description: "Focus / maximize Executive Intelligence" },
  { keys: ["⌘", "0"], description: "Reset panel layout" },
  { keys: ["Esc"], description: "Restore maximized panel / close this dialog" },
  { keys: ["⌘", "/"], description: "Toggle this shortcuts panel" },
];

export default function ShortcutsOverlay({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/30 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[28px] border border-gray-200 bg-white p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Keyboard className="text-[#A8C6FF]" size={20} />
                <h2 className="text-lg font-semibold">Keyboard Shortcuts</h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-6 space-y-3">
              {SHORTCUTS.map((shortcut) => (
                <div
                  key={shortcut.description}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-gray-600">{shortcut.description}</span>

                  <span className="flex gap-1">
                    {shortcut.keys.map((key) => (
                      <kbd
                        key={key}
                        className="rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-xs font-medium text-gray-500"
                      >
                        {key}
                      </kbd>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
