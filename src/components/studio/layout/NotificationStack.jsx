import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import useStudioStore from "../../../store/studioStore";

const NOTIFICATION_TTL_MS = 6000;

const ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
};

const COLORS = {
  success: "border-green-200 bg-green-50 text-green-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  info: "border-[#A8C6FF] bg-[#EEF6FF] text-[#3A82F7]",
};

function NotificationCard({ notification, onDismiss }) {
  useEffect(() => {
    const timeout = setTimeout(onDismiss, NOTIFICATION_TTL_MS);
    return () => clearTimeout(timeout);
  }, [onDismiss]);

  const Icon = ICONS[notification.type] ?? Info;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.95 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`flex w-80 items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg backdrop-blur ${
        COLORS[notification.type] ?? COLORS.info
      }`}
    >
      <Icon size={18} className="mt-0.5 shrink-0" />
      <p className="flex-1 text-sm leading-snug">{notification.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="text-current opacity-50 transition hover:opacity-100"
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </motion.div>
  );
}

export default function NotificationStack() {
  const notifications = useStudioStore((state) => state.notifications);
  const dismissNotification = useStudioStore(
    (state) => state.dismissNotification
  );

  return (
    <div className="pointer-events-none fixed right-6 top-24 z-50 flex flex-col gap-3">
      <AnimatePresence>
        {notifications.map((notification) => (
          <div key={notification.id} className="pointer-events-auto">
            <NotificationCard
              notification={notification}
              onDismiss={() => dismissNotification(notification.id)}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
