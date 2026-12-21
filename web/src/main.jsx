import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import Audit from "./pages/Audit.jsx";
import Data from "./pages/Data.jsx";
import Review from "./pages/Review.jsx";
import Convert from "./pages/Convert.jsx";
import { FestivalDetail, FestivalList } from "./pages/Festivals.jsx";
import Holidays from "./pages/Holidays.jsx";
import Month from "./pages/Month.jsx";
import Today from "./pages/Today.jsx";
import "./styles.css";
import { Shell, useL } from "./ui.jsx";

function NotFound() {
  const { t } = useL();
  return (
    <>
      <h1>{t("Not found", "फेला परेन")}</h1>
      <p>
        <Link to="/">{t("Back to today", "आज फर्कनुहोस्")}</Link>
      </p>
    </>
  );
}

if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("/sw.js").catch(() => console.warn("Offline mode unavailable")),
  );
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/convert" element={<Convert />} />
          <Route path="/calendar" element={<Month />} />
          <Route path="/calendar/:year/:month" element={<Month />} />
          <Route path="/holidays" element={<Holidays />} />
          <Route path="/holidays/:year" element={<Holidays />} />
          <Route path="/festivals" element={<FestivalList />} />
          <Route path="/festivals/:id" element={<FestivalDetail />} />
          <Route path="/audit" element={<Audit />} />
          <Route path="/review" element={<Review />} />
          <Route path="/data" element={<Data />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Shell>
    </BrowserRouter>
  </StrictMode>,
);
