import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The API runs on port 8005; Vite forwards /api calls to it in dev and preview.
const proxy = { "/api": "http://localhost:8005" };

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy,
    // Demo mode reads the seed catalog from ../server.
    fs: { allow: [".."] }
  },
  preview: { port: 5173, proxy }
});
