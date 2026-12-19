import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./immersive.css";
import ImmersiveApp from "./ImmersiveApp.jsx";

// Entry for the immersive design. vite.config.js points index.html here when
// VITE_IMMERSIVE_DESIGN=on; otherwise the site boots from src/main.jsx.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ImmersiveApp />
  </StrictMode>
);
