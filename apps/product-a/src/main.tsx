import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Standalone entry: lets this remote run on its own at http://localhost:3001
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24, maxWidth: 480 }}>
      <App />
    </div>
  </StrictMode>,
);
