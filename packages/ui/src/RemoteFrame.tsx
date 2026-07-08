import type { CSSProperties, ReactNode } from "react";

export function RemoteFrame({ title, children }: { title: string; children: ReactNode }) {
  const frame: CSSProperties = {
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    padding: 20,
    background: "#fff",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.08)",
  };
  const header: CSSProperties = {
    margin: "0 0 12px",
    fontSize: 14,
    fontWeight: 700,
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  };
  return (
    <section style={frame}>
      <h2 style={header}>{title}</h2>
      {children}
    </section>
  );
}
