/**
 * After `vite build`, gives every route its own folder with a copy of
 * index.html (e.g. v2/projects/Wind_Energy_MARL/index.html). GitHub Pages
 * then serves each URL directly, so links work on reload and when shared,
 * with no 404 tricks. The app reads the path to decide what to show.
 *
 * Usage: node scripts/route-pages.mjs <outDir>
 */
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.argv[2];
if (!outDir) throw new Error("Pass the build output folder, e.g. node scripts/route-pages.mjs ../../v2");

const projects = JSON.parse(readFileSync(join(here, "../src/data/projectIndex.generated.json"), "utf8"));
const routes = ["projects", "grid", "tools", ...projects.filter((p) => !p.external).map((p) => `projects/${p.slug}`)];

for (const route of routes) {
  mkdirSync(join(outDir, route), { recursive: true });
  copyFileSync(join(outDir, "index.html"), join(outDir, route, "index.html"));
}
console.log(`route-pages: ${routes.length} route folders in ${outDir}`);
