import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";

// Product B runs as an independently deployable Module Federation *remote*.
// It exposes ./App, which the host loads at runtime from /remoteEntry.js.
export default defineConfig({
  base: "http://localhost:3002/",
  server: { port: 3002, strictPort: true, cors: true },
  preview: { port: 3002, strictPort: true, cors: true },
  plugins: [
    react(),
    federation({
      name: "product_b",
      filename: "remoteEntry.js",
      dts: false,
      exposes: {
        "./App": "./src/App.tsx",
      },
      shared: {
        react: { singleton: true, requiredVersion: "^19.0.0" },
        "react-dom": { singleton: true, requiredVersion: "^19.0.0" },
      },
    }),
  ],
  build: {
    target: "chrome89",
    cssCodeSplit: false,
  },
});
