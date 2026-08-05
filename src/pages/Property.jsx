import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

import AppLayout from "../components/layout/AppLayout";
import AnalysisScreen from "../components/property/AnalysisScreen";

export default function Property() {
  const navigate = useNavigate();

  const [address, setAddress] = useState("");
  const [analyzing, setAnalyzing] = useState(false);

  const beginAnalysis = () => {
    if (!address.trim()) return;

    setAnalyzing(true);
  };

  if (analyzing) {
    return (
      <AnalysisScreen
        address={address}
        onComplete={() => navigate("/studio")}
      />
    );
  }

  return (
    <AppLayout>

      <div className="min-h-screen bg-white flex items-center justify-center px-8">

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="w-full max-w-3xl"
        >

          <h1 className="text-5xl font-semibold text-center text-black mb-5">
            Where is your property?
          </h1>

          <p className="text-center text-gray-500 text-lg mb-14">
            Enter the property address and let Spatio understand everything about your site.
          </p>

          <div className="relative">

            <MapPin
              size={22}
              className="absolute left-7 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              autoFocus
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  beginAnalysis();
                }
              }}
              placeholder="551 NW 53rd Street, Miami, FL"
              className="
                w-full
                rounded-3xl
                border
                border-gray-200
                bg-white
                py-7
                pl-16
                pr-8
                text-xl
                text-black
                placeholder:text-gray-400
                outline-none
                transition-all
                duration-300
                focus:border-[#A8C6FF]
                focus:ring-4
                focus:ring-[#EEF6FF]
              "
            />

          </div>

          <p className="mt-5 text-center text-sm text-gray-400">
            Press <strong>Enter</strong> to begin.
          </p>

        </motion.div>

      </div>

    </AppLayout>
  );
}