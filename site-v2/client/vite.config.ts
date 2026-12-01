import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Vite config: React + Tailwind v4 plugin, "@" alias to /src,
// and a dev proxy so /api calls reach the Express server on :8787.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  server: { proxy: { "/api": "http://localhost:8787" } },
  // Main bundle is React + Motion + Anime.js (~180 KB gzipped); the charts
  // load separately. Raise the warning threshold to match.
  build: {
    chunkSizeWarningLimit: 600,
    // ".min.js" names: Vite already minifies, and the Jekyll site's
    // jekyll-terser plugin skips *.min.js, so the bundle ships untouched.
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name]-[hash].min.js",
        chunkFileNames: "assets/[name]-[hash].min.js",
      },
    },
  },
});
