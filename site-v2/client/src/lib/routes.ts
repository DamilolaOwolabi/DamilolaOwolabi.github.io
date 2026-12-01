/**
 * Routes for the multi-page v2 site. Each route is a real folder with its own
 * index.html (copied at build time by scripts/route-pages.mjs), so links are
 * plain <a href> and every URL works on reload and when shared.
 */
import projectIndex from "@/data/projectIndex.generated.json";

/** "/v2/" in production and dev (set by Vite's `base`). */
export const BASE = import.meta.env.BASE_URL;

export type ProjectMeta = (typeof projectIndex)[number];
export const PROJECTS: ProjectMeta[] = projectIndex;
const SLUGS = new Set(PROJECTS.map((p) => p.slug));

export type Route =
  | { kind: "home" }
  | { kind: "projects" }
  | { kind: "project"; slug: string }
  | { kind: "page"; page: "grid" | "tools" };

export const routes = {
  home: (hash = "") => `${BASE}${hash ? `#${hash}` : ""}`,
  projects: (hash = "") => `${BASE}projects/${hash ? `#${hash}` : ""}`,
  project: (slug: string) => `${BASE}projects/${slug}/`,
  grid: () => `${BASE}grid/`,
  tools: () => `${BASE}tools/`,
};

/** Works out which page to show from the URL path. */
export function parseRoute(pathname: string): Route {
  const path = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname.replace(/^\//, "");
  const parts = path.split("/").filter(Boolean);
  if (parts[0] === "projects" && parts[1] && SLUGS.has(parts[1])) return { kind: "project", slug: parts[1] };
  if (parts[0] === "projects") return { kind: "projects" };
  if (parts[0] === "grid") return { kind: "page", page: "grid" };
  if (parts[0] === "tools") return { kind: "page", page: "tools" };
  return { kind: "home" };
}

/**
 * Maps a link inside a write-up from the main site to its v2 page, so readers
 * stay in v2. Returns null for anything v2 doesn't have (CV, PDFs, images).
 */
export function toV2Href(href: string): string | null {
  const [path, hash] = href.split("#");
  const withHash = (to: string) => (hash ? `${to}#${hash}` : to);
  const m = path.match(/^\/projects\/([^/]+)\/?$/);
  if (m && SLUGS.has(m[1])) return withHash(routes.project(m[1]));
  if (/^\/projects\/?$/.test(path)) return withHash(routes.projects());
  if (/^\/grid\/?$/.test(path)) return withHash(routes.grid());
  if (/^\/tools\/?$/.test(path)) return withHash(routes.tools());
  if (path === "/" || path === "") return hash ? null : routes.home();
  return null;
}
