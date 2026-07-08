import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { federation } from "@module-federation/vite";

// The host (shell). It owns routing/layout and pulls products a/b/c in at
// runtime from their own deploy origins. Bump an entry URL to point at a
// different environment (staging/prod) without rebuilding the host.
export default defineConfig({
  server: { port: 3000, strictPort: true, cors: true },
  preview: { port: 3000, strictPort: true, cors: true },
  plugins: [
    react(),
    federation({
      name: "host",
      dts: false,
      remotes: {
        product_a: {
          type: "module",
          name: "product_a",
          entry: "http://localhost:3001/remoteEntry.js",
        },
        product_b: {
          type: "module",
          name: "product_b",
          entry: "http://localhost:3002/remoteEntry.js",
        },
        product_c: {
          type: "module",
          name: "product_c",
          entry: "http://localhost:3003/remoteEntry.js",
        },
      },
      shared: {
        react: { singleton: true, requiredVersion: "^19.0.0" },
        "react-dom": { singleton: true, requiredVersion: "^19.0.0" },
      },
    }),
  ],
  build: {
    target: "chrome89",
  },
});
