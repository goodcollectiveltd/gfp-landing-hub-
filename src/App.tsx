import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import AdminConsole from "@/pages/AdminConsole";
import GeneratePage from "@/pages/GeneratePage";
import HubPage from "@/pages/HubPage";
import PublicPage from "@/pages/PublicPage";
import ProbioticPlusAdvertorial from "@/pages/ProbioticPlusAdvertorial";
import EightReasonsAdvertorial from "@/pages/EightReasonsAdvertorial";
import FiveReasonsAllergyAdvertorial from "@/pages/FiveReasonsAllergyAdvertorial";
import CheckThePacketAdvertorial from "@/pages/CheckThePacketAdvertorial";
import TenReasonsFillerAdvertorial from "@/pages/TenReasonsFillerAdvertorial";
import FiveReasonsPawsAdvertorial from "@/pages/FiveReasonsPawsAdvertorial";
import SuePabloAdvertorial from "@/pages/SuePabloAdvertorial";
import SuePabloV2Advertorial from "@/pages/SuePabloV2Advertorial";
import NeverBakedAdvertorial from "./pages/NeverBakedAdvertorial";
import VsPetlabAdvertorial from "./pages/VsPetlabAdvertorial";
import FiveReasonsGalleryAdvertorial from "@/pages/FiveReasonsGalleryAdvertorial";
import SevenReasonsItchAdvertorial from "@/pages/SevenReasonsItchAdvertorial";
import ItchGutLetter from "@/pages/ItchGutLetter";
import Showcase from "@/pages/Showcase";
import Login from "@/pages/Login";
import NotFound from "@/pages/NotFound";
import ProtectedRoute from "@/components/ProtectedRoute";

// Surfaces:
//   /          → bounce to the main store (public root of the ad subdomain)
//   /login     → owner sign-in (public)
//   /admin     → admin console      (gated)
//   /new       → generator          (gated)
//   /p/:slug   → public landing page (public — Meta-ad traffic)
//
// The bare subdomain root is for public ad traffic, so it sends visitors to the
// store. netlify.toml redirects it at the edge (no app load); this client-side
// route is the fallback for any in-app <Link to="/">.
function StoreRedirect() {
  useEffect(() => { window.location.replace("https://goodforpets.co"); }, []);
  return null;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<StoreRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminConsole />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new"
        element={
          <ProtectedRoute>
            <GeneratePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/hub"
        element={
          <ProtectedRoute>
            <HubPage />
          </ProtectedRoute>
        }
      />
      {/* Bespoke golden page — art-directed clone of the live Replo advertorial. */}
      <Route path="/p/5-strain-probiotic-plus" element={<ProbioticPlusAdvertorial />} />
      <Route path="/p/8-reasons" element={<EightReasonsAdvertorial />} />
      <Route path="/p/5-reasons" element={<FiveReasonsAllergyAdvertorial />} />
      <Route path="/p/check-the-packet" element={<CheckThePacketAdvertorial />} />
      <Route path="/p/checkthelabel" element={<TenReasonsFillerAdvertorial />} />
      <Route path="/p/5reasons" element={<FiveReasonsPawsAdvertorial />} />
      <Route path="/p/pablo" element={<SuePabloAdvertorial />} />
      <Route path="/p/pablo-v2" element={<SuePabloV2Advertorial />} />
      <Route path="/p/never-baked" element={<NeverBakedAdvertorial />} />
      <Route path="/p/vs-petlab" element={<VsPetlabAdvertorial />} />
      <Route path="/p/5-reasons-gallery" element={<FiveReasonsGalleryAdvertorial />} />
      <Route path="/p/itch-7-reasons" element={<SevenReasonsItchAdvertorial />} />
      <Route path="/p/itch-gut-letter" element={<ItchGutLetter />} />
      <Route path="/p/:slug" element={<PublicPage />} />
      <Route path="/showcase" element={<Showcase />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
