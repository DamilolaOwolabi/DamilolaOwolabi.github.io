import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// The main site. Project pages load their write-ups from it (same origin in
// production); in dev, Vite proxies those paths to the live site.
const MAIN_SITE = "https://damilolaowolabi.github.io";
const fromMainSite = { target: MAIN_SITE, changeOrigin: true };

// Vite config: React + Tailwind v4 plugin, "@" alias to /src, served under
// /v2/, plus dev proxies for the contact API and the main site's pages.
export default defineConfig({
  base: "/v2/",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  server: {
    proxy: {
      "/api": "http://localhost:8787",
      "/projects": fromMainSite,
      "/grid": fromMainSite,
      "/tools": fromMainSite,
      "/assets": fromMainSite,
    },
  },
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
