import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
// Styles for project write-ups and their widgets (see styles/project.css).
import "./styles/legacy.generated.css";
import "./styles/project.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
