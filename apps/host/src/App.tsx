import { lazy } from "react";
import { Badge, LanguageSwitcher, useT, type Dict } from "@mf/ui";
import { RemoteSlot } from "./RemoteSlot";

// Each product is loaded at runtime from its own remoteEntry.js — no rebuild of
// the host is needed when a product redeploys. The host imports each remote's
// exposed `./App` (i.e. its own src/App.tsx — the app itself).
const ProductA = lazy(() => import("product_a/App"));
const ProductB = lazy(() => import("product_b/App"));
const ProductC = lazy(() => import("product_c/App"));

const dict: Dict = {
  ko: {
    title: "Module Federation Host",
    subtitle: "host(:3000) 가 product a(:3001) · b(:3002) · c(:3003) 를 런타임에 합성합니다.",
  },
  en: {
    title: "Module Federation Host",
    subtitle: "host(:3000) composes product a(:3001) · b(:3002) · c(:3003) at runtime.",
  },
  ja: {
    title: "Module Federation ホスト",
    subtitle: "host(:3000) が product a(:3001) · b(:3002) · c(:3003) をランタイムで合成します。",
  },
};

export default function App() {
  const t = useT(dict);
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 880, margin: "0 auto", padding: 24 }}>
      <header style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          <h1 style={{ margin: "0 0 6px" }}>
            {t("title")} <Badge tone="host">shell</Badge>
          </h1>
          {/* Switching here propagates to every remote via the shared i18n store. */}
          <LanguageSwitcher />
        </div>
        <p style={{ margin: 0, color: "#64748b" }}>{t("subtitle")}</p>
      </header>
      <main style={{ display: "grid", gap: 16 }}>
        <RemoteSlot name="Product A" component={ProductA} />
        <RemoteSlot name="Product B" component={ProductB} />
        <RemoteSlot name="Product C" component={ProductC} />
      </main>
    </div>
  );
}
