import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import useProjectStore from "../../store/projectStore";

const STEPS = [
  "Locating parcel",
  "Retrieving property records",
  "Determining zoning",
  "Calculating buildable envelope",
  "Analyzing FAR",
  "Checking setbacks",
  "Reviewing flood & environmental data",
  "Analyzing utilities",
  "Running market analysis",
  "Building financial model",
  "Property intelligence complete"
];

export default function AnalysisScreen({ address, onComplete }) {
  const [current, setCurrent] = useState(-1);
  const startAnalysis = useProjectStore((state) => state.startAnalysis);
  const finishAnalysis = useProjectStore((state) => state.finishAnalysis);

  useEffect(() => {
    startAnalysis();

    let index = -1;

    const timer = setInterval(() => {
      index++;

      setCurrent(index);

      if (index >= STEPS.length - 1) {
        clearInterval(timer);

        finishAnalysis({
          address,
          zoning: null,
          far: null,
          maxHeight: null,
          utilities: null,
          floodZone: null,
        });

        setTimeout(() => {
          onComplete?.();
        }, 1200);
      }
    }, 500);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">

      <div className="w-full max-w-xl">

        <h1 className="text-4xl font-semibold text-center mb-12">
          Understanding your property...
        </h1>

        <div className="space-y-5">

          {STEPS.map((step, index) => (
            <AnimatePresence key={step}>

              {current >= index && (

                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: .35 }}
                  className="flex items-center gap-4"
                >

                  <div className="w-7 h-7 rounded-full bg-[#A8C6FF] flex items-center justify-center text-white text-sm">
                    ✓
                  </div>

                  <span className="text-gray-700 text-lg">
                    {step}
                  </span>

                </motion.div>

              )}

            </AnimatePresence>
          ))}

        </div>

      </div>

    </div>
  );
}