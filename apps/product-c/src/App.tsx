import { useState } from "react";
import { Badge, RemoteFrame } from "@mf/ui";

// This is the exposed federated component. It is rendered standalone here
// (via main.tsx) AND consumed remotely by the host shell — same code, both modes.
export default function App() {
  const [count, setCount] = useState(0);
  return (
    <RemoteFrame title="Product C">
      <p style={{ margin: "0 0 12px", color: "#334155" }}>
        <Badge tone="c">remote: product_c</Badge> served from{" "}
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
        Product C clicked {count} times
      </button>
    </RemoteFrame>
  );
}
