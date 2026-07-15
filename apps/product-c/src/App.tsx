import { useState } from "react";
import { Badge, RemoteFrame, useT, type Dict } from "@mf/ui";

// Strings for this remote. `useT` binds them to the shared language, so when the
// host switches language this component re-renders in the new locale too.
const dict: Dict = {
  ko: { servedFrom: "에서 서빙됨:", clicks: "Product C 를 {n}번 클릭했습니다" },
  en: { servedFrom: "served from", clicks: "Product C clicked {n} times" },
  ja: { servedFrom: "から配信:", clicks: "Product C を {n} 回クリックしました" },
};

// This is the exposed federated component. It is rendered standalone here
// (via main.tsx) AND consumed remotely by the host shell — same code, both modes.
export default function App() {
  const [count, setCount] = useState(0);
  const t = useT(dict);
  return (
    <RemoteFrame title="Product C">
      <p style={{ margin: "0 0 12px", color: "#334155" }}>
        <Badge tone="c">remote: product_c</Badge> {t("servedFrom")}{" "}
        <code>http://localhost:3003/remoteEntry.js</code>
      </p>
      <button
        onClick={() => setCount((c) => c + 1)}
        style={{
          padding: "8px 16px",
          borderRadius: 8,
          border: "none",
          background: "#0f172a",
          color: "#fff",
          cursor: "pointer",
        }}
      >
        {t("clicks", { n: count })}
      </button>
    </RemoteFrame>
  );
}
