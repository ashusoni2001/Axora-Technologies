import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./look.js";
import "./fonts/fonts.css";
import "./desk.css";
import DeskApp from "./DeskApp.jsx";

// Entry for the Clear Desk design. vite.config.js points index.html here when
// VITE_CLEAR_DESK_DESIGN=on; otherwise the site boots from one of the other designs.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <DeskApp />
  </StrictMode>
);

// All fonts up front: a page that is opened later never shows its headline in another font first.
for (const font of document.fonts) font.load();
