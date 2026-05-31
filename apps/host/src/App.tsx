import { lazy } from "react";
import { Badge } from "@mf/ui";
import { RemoteSlot } from "./RemoteSlot";

// Each product is loaded at runtime from its own remoteEntry.js — no rebuild of
// the host is needed when a product redeploys.
const ProductA = lazy(() => import("product_a/App"));
const ProductB = lazy(() => import("product_b/App"));
const ProductC = lazy(() => import("product_c/App"));

export default function App() {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 880, margin: "0 auto", padding: 24 }}>
      <header style={{ marginBottom: 24 }}>
        <h1 style={{ margin: "0 0 6px" }}>
          Module Federation Host <Badge tone="host">shell</Badge>
        </h1>
        <p style={{ margin: 0, color: "#64748b" }}>
          host(:3000) 가 product a(:3001) · b(:3002) · c(:3003) 를 런타임에 합성합니다.
        </p>
      </header>
      <main style={{ display: "grid", gap: 16 }}>
        <RemoteSlot name="Product A" component={ProductA} />
        <RemoteSlot name="Product B" component={ProductB} />
        <RemoteSlot name="Product C" component={ProductC} />
      </main>
    </div>
  );
}
