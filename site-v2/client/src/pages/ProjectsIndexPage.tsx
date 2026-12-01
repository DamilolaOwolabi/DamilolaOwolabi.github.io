import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { PROJECTS, type ProjectMeta, routes } from "@/lib/routes";

/** Groups shown on the page, in order. Each project lands in the first match. */
const GROUPS: { id: string; title: string; note: string; test: (p: ProjectMeta) => boolean }[] = [
  {
    id: "featured",
    title: "Grid, energy and research",
    note: "The ERCOT capstone, the field and lab work, and the published research.",
    test: (p) => ["Wind_Energy_MARL", "Cotton_Drone_Analysis", "Organic_Photovoltaics"].includes(p.slug),
  },
  {
    id: "data-science",
    title: "Data science and machine learning",
    note: "Modelling projects from the SMU MS in Data Science, plus a personal app.",
    test: (p) => !p.series && !p.slug.startsWith("DS_6390"),
  },
  {
    id: "ml-lab",
    title: "Machine learning lab, DS 7333",
    note: "One in-browser app per week of the course, each built on real results from my notebooks.",
    test: (p) => p.series === "ds7333",
  },
  {
    id: "visualization",
    title: "Data visualization, DS 6390",
    note: "Charts, dashboards and animations in D3, Plotly, Excel and Processing.",
    test: (p) => p.slug.startsWith("DS_6390"),
  },
];

/** Every project from /_projects, grouped, with a search box. */
export function ProjectsIndexPage() {
  const [query, setQuery] = useState("");
  const reduce = useReducedMotion();

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = (p: ProjectMeta) =>
      !q || [p.title, p.description, ...p.tools].some((s) => s.toLowerCase().includes(q));
    const placed = new Set<string>();
    return GROUPS.map((g) => {
      const items = PROJECTS.filter((p) => !placed.has(p.slug) && g.test(p));
      items.forEach((p) => placed.add(p.slug));
      return { ...g, items: items.filter(matches) };
    });
  }, [query]);

  const shown = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-28 pb-16 md:px-8 md:pt-36">
      <h1 className="display text-[clamp(2.4rem,7vw,5rem)]">Projects</h1>
      <p className="prose-serif mt-4 max-w-[56ch] text-lg text-muted-foreground md:text-xl">
        All {PROJECTS.length} projects: grid and energy work, machine learning, a weekly ML lab, and data visualization.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <label className="w-full max-w-md text-sm font-semibold" htmlFor="project-search">
          Search projects
          <input
            className="mt-1.5 w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-base outline-none focus-visible:border-phase-c focus-visible:ring-2 focus-visible:ring-phase-c/25"
            id="project-search"
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try Python, ERCOT or regression"
            type="search"
            value={query}
          />
        </label>
        <p aria-live="polite" className="self-end pb-3 text-sm text-muted-foreground">
          {query ? `${shown} of ${PROJECTS.length} match` : null}
        </p>
      </div>

      {shown === 0 ? (
        <p className="mt-12 text-muted-foreground">
          No projects mention “{query}”. Try a tool like Python or R, or{" "}
          <button className="font-semibold text-foreground underline decoration-phase-c decoration-2 underline-offset-4" onClick={() => setQuery("")} type="button">
            clear the search
          </button>
          .
        </p>
      ) : null}

      {groups.map((g) =>
        g.items.length ? (
          <section aria-labelledby={`${g.id}-title`} className="mt-16 scroll-mt-28" id={g.id} key={g.id}>
            <div className="border-t-2 border-foreground pt-5">
              <h2 className="display text-[clamp(1.5rem,3.4vw,2.3rem)]" id={`${g.id}-title`}>
                {g.title}
              </h2>
              <p className="prose-serif mt-2 max-w-[60ch] text-muted-foreground">{g.note}</p>
            </div>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((p, i) => (
                <motion.li
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  key={p.slug}
                  transition={{ duration: 0.45, delay: Math.min(i, 6) * 0.04 }}
                  viewport={{ once: true, amount: 0.3 }}
                  whileInView={{ opacity: 1, y: 0 }}
                >
                  <ProjectTile project={p} />
                </motion.li>
              ))}
            </ul>
          </section>
        ) : null
      )}
    </div>
  );
}

function ProjectTile({ project: p }: { project: ProjectMeta }) {
  const external = Boolean(p.external);
  return (
    <a
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-phase-c focus-visible:outline-2 focus-visible:outline-phase-c"
      href={external ? p.external! : routes.project(p.slug)}
      {...(external ? { rel: "noreferrer", target: "_blank" } : {})}
    >
      {p.img ? (
        <img alt="" className="aspect-[16/9] w-full border-b border-border object-cover" loading="lazy" src={p.img} />
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        {p.series === "ds7333" && p.week ? <p className="text-sm text-muted-foreground">Week {p.week}</p> : null}
        <h3 className="text-lg font-bold leading-snug group-hover:text-phase-c">{p.title}</h3>
        <p className="prose-serif mt-2 text-[0.95rem] text-muted-foreground">{p.description}</p>
        <p className="mt-auto pt-4 text-xs text-muted-foreground">
          {p.tools.slice(0, 4).join(", ")}
          {external ? <span className="block pt-1 font-semibold text-foreground">Opens the app's site</span> : null}
        </p>
      </div>
    </a>
  );
}
