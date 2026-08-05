import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import AppLayout from "../components/layout/AppLayout";
import logo from "../assets/logos/spatio-logo-stacked.png";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="relative flex min-h-screen items-center justify-center bg-white">

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center"
        >

          <motion.img
            src={logo}
            alt="Spatio"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="w-80"
          />

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            onClick={() => navigate("/property")}
            className="
              mt-24
              flex
              items-center
              gap-3
              rounded-full
              border
              border-gray-200
              px-8
              py-4
              text-sm
              font-medium
              hover:border-[#A8C6FF]
              hover:bg-[#F8FBFF]
              transition
            "
          >
            Begin
            <ArrowRight size={18} />
          </motion.button>

        </motion.div>

      </div>
    </AppLayout>
  );
}