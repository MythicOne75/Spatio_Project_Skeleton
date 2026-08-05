import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing";
import Property from "./pages/Property";
import Studio from "./pages/Studio";

export default function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Landing />} />

        <Route path="/property" element={<Property />} />

        <Route path="/studio" element={<Studio />} />

      </Routes>

    </BrowserRouter>
  );
}