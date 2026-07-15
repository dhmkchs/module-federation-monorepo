import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LanguageSwitcher } from "@mf/ui";
import App from "./App";

// Standalone entry: lets this remote run on its own at http://localhost:3003.
// The switcher uses the same shared i18n store the host drives.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24, maxWidth: 480 }}>
      <div style={{ marginBottom: 16 }}>
        <LanguageSwitcher />
      </div>
      <App />
    </div>
  </StrictMode>,
);
