import type { CSSProperties, ReactNode } from "react";

const palette: Record<string, string> = {
  a: "#6366f1",
  b: "#10b981",
  c: "#f59e0b",
  host: "#0f172a",
};

export function Badge({ tone = "host", children }: { tone?: keyof typeof palette; children: ReactNode }) {
  const style: CSSProperties = {
    display: "inline-block",
    padding: "2px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    color: "#fff",
    background: palette[tone] ?? palette.host,
  };
  return <span style={style}>{children}</span>;
}
