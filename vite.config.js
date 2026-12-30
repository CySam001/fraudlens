import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The frontend never talks to the Anthropic API directly.
// In dev, calls to /api are proxied to the Express server (server/proxy.js),
// which holds the key. This keeps the API key off the client entirely.
export default defineConfig({
  base: "./", // relative paths, so the build works under any subfolder
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
