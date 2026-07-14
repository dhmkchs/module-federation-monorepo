import type { CSSProperties } from "react";
import { LANGS, setLang, useLang } from "./i18n";

// A shared control that switches the language for the whole app (host + all
// remotes). Rendered in the host header; also usable inside a standalone remote.
export function LanguageSwitcher() {
  const lang = useLang();
  const base: CSSProperties = {
    padding: "4px 12px",
    borderRadius: 999,
    border: "1px solid #cbd5e1",
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    background: "#fff",
    color: "#475569",
  };
  const active: CSSProperties = {
    ...base,
    background: "#0f172a",
    border: "1px solid #0f172a",
    color: "#fff",
  };
  return (
    <div style={{ display: "inline-flex", gap: 6 }} role="group" aria-label="language">
      {LANGS.map(({ code, label }) => {
        const selected = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={selected}
            style={selected ? active : base}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
