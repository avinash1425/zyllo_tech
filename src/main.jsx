import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import "./app/globals.css";
import App from "./App";
import { AuthProvider } from "@/lib/auth";
import { capturePrerenderSnapshot } from "@/lib/prerender";

const container = document.getElementById("root");
// Copy the prerendered page before createRoot() replaces it, so the first
// Suspense fallback shows the real page instead of a spinner (see prerender.js).
capturePrerenderSnapshot(container);

createRoot(container).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
);
