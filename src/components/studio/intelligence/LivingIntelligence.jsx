import { motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function LivingIntelligence() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-white">
      {/* Ambient Glow */}

      <div className="absolute h-[900px] w-[900px] rounded-full bg-blue-200 opacity-20 blur-[180px]" />

      <div className="absolute h-[650px] w-[650px] rounded-full bg-cyan-200 opacity-20 blur-[180px]" />

      {/* Orb */}

      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : { scale: [1, 1.04, 1], opacity: [0.92, 1, 0.92] }
        }
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="relative flex h-64 w-64 items-center justify-center rounded-full"
      >
        {/* Outer Glow */}

        <div className="absolute h-full w-full rounded-full bg-gradient-to-r from-blue-300 to-cyan-300 opacity-40 blur-3xl" />

        {/* Glass Ring — a conic gradient masked to a ring, so the rotation is
            actually visible (a uniform circular border looks identical at
            every rotation angle). */}

        <motion.div
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          className="absolute h-full w-full rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, rgba(147,197,253,0.9), rgba(165,243,252,0.1) 30%, rgba(165,243,252,0.1) 70%, rgba(147,197,253,0.9) 100%)",
            WebkitMask:
              "radial-gradient(farthest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1.5px))",
            mask: "radial-gradient(farthest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1.5px))",
          }}
        />

        {/* Core */}

        <div className="absolute h-40 w-40 rounded-full bg-gradient-to-br from-blue-300 via-sky-200 to-cyan-100 shadow-[0_0_80px_rgba(96,165,250,.45)]" />

        {/* Inner Glow */}

        <motion.div
          animate={
            prefersReducedMotion ? undefined : { scale: [0.95, 1.08, 0.95] }
          }
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute h-20 w-20 rounded-full bg-white opacity-80 blur-xl"
        />
      </motion.div>

      {/* Welcome */}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: prefersReducedMotion ? 0 : 1.2 }}
        className="relative mt-16 flex flex-col items-center text-center"
      >
        <h1 className="text-5xl font-semibold tracking-tight text-slate-800">
          Welcome to Spatio
        </h1>

        <p className="mt-6 max-w-lg text-xl text-slate-500">
          I'm here to help you create your next development.
        </p>

        <motion.button
          type="button"
          onClick={() => navigate("/property")}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: prefersReducedMotion ? 0.3 : 2 }}
          className="mt-12 flex items-center gap-3 rounded-full border border-gray-200 px-8 py-4 text-sm font-medium transition hover:border-[#A8C6FF] hover:bg-[#F8FBFF]"
        >
          Begin
          <ArrowRight size={18} />
        </motion.button>
      </motion.div>
    </div>
  );
}
