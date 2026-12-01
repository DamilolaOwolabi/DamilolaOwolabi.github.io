import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PROJECTS, type ProjectMeta, routes, toV2Href } from "@/lib/routes";

/**
 * One project (or the grid dashboard / calculator) in the v2 design.
 *
 * The write-up itself is not copied into v2. It is fetched at runtime from the
 * page the main Jekyll site already builds (e.g. /projects/Wind_Energy_MARL/),
 * and its <article> is rendered here. That keeps one source of truth: edit a
 * project in /_projects and both sites update. Interactive widgets in the
 * write-up (charts, the eShop explorer, the ML labs) have their scripts re-run
 * after the content is placed, and links to other projects are rewritten to
 * their v2 pages so readers stay in v2.
 */

interface Props {
  /** Path of the main-site page to load, e.g. "/projects/Wind_Energy_MARL/". */
  source: string;
  /** Project slug when this is a project (drives cover, tools, next link). */
  slug?: string;
}

interface Loaded {
  title: string;
  description: string;
  html: string;
  scripts: ScriptSpec[];
}

interface ScriptSpec {
  src?: string;
  code?: string;
  attrs: [string, string][];
}

// Main-site scripts v2 doesn't need: site chrome, not part of a project.
const SKIP_SCRIPTS = [/\/assets\/js\/site\.js/];

/** Pulls the title, description, article HTML and its scripts out of a page. */
function extract(pageHtml: string): Loaded {
  const doc = new DOMParser().parseFromString(pageHtml, "text/html");
  const article = doc.querySelector(".post article") ?? doc.querySelector("article");
  if (!article) throw new Error("No article on that page.");

  // Executable scripts are removed and re-run by hand later (scripts added via
  // innerHTML never execute). JSON data blocks (type="application/json") stay
  // in the DOM because widgets read them by id.
  const scripts: ScriptSpec[] = [];
  article.querySelectorAll("script").forEach((el) => {
    const type = el.getAttribute("type");
    if (type && type !== "text/javascript" && type !== "module") return;
    const src = el.getAttribute("src") ?? undefined;
    el.remove();
    if (src && SKIP_SCRIPTS.some((re) => re.test(src))) return;
    const attrs = [...el.attributes]
      .filter((a) => !["src", "defer", "async"].includes(a.name))
      .map((a) => [a.name, a.value] as [string, string]);
    scripts.push({ src, code: src ? undefined : el.textContent ?? "", attrs });
  });

  // Keep readers in v2: project, grid and tools links go to their v2 pages.
  article.querySelectorAll<HTMLAnchorElement>("a[href^='/']").forEach((a) => {
    const to = toV2Href(a.getAttribute("href")!);
    if (to) a.setAttribute("href", to);
  });

  return {
    title: doc.querySelector(".post-title")?.textContent?.trim() ?? doc.title,
    description: doc.querySelector(".post-description")?.textContent?.trim() ?? "",
    html: article.innerHTML,
    scripts,
  };
}

/** Runs scripts one after another, waiting for each external file to load. */
async function runScripts(scripts: ScriptSpec[], signal: { cancelled: boolean }) {
  for (const spec of scripts) {
    if (signal.cancelled) return;
    const el = document.createElement("script");
    for (const [k, v] of spec.attrs) el.setAttribute(k, v);
    el.dataset.projectScript = "";
    if (spec.src) {
      await new Promise<void>((resolve) => {
        el.onload = () => resolve();
        el.onerror = () => resolve(); // a missing chart shouldn't block the rest
        el.src = spec.src!;
        document.body.appendChild(el);
      });
    } else {
      el.textContent = spec.code ?? "";
      document.body.appendChild(el);
    }
  }
}

/** Projects in reading order for the "next project" link. */
const ORDER = PROJECTS.filter((p) => !p.external);

export function ProjectPage({ source, slug }: Props) {
  const meta: ProjectMeta | undefined = slug ? PROJECTS.find((p) => p.slug === slug) : undefined;
  const [state, setState] = useState<{ status: "loading" } | { status: "error"; message: string } | ({ status: "ready" } & Loaded)>({
    status: "loading",
  });
  const bodyRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // 1. Fetch and parse the main-site page.
  useEffect(() => {
    let alive = true;
    fetch(source)
      .then((res) => {
        if (!res.ok) throw new Error(`The page answered ${res.status}.`);
        return res.text();
      })
      .then((html) => alive && setState({ status: "ready", ...extract(html) }))
      .catch((err: Error) => alive && setState({ status: "error", message: err.message }));
    return () => {
      alive = false;
    };
  }, [source]);

  // 2. Once the article is on the page, run its widget scripts and honour
  //    any #anchor in the URL (e.g. #explorer).
  useEffect(() => {
    if (state.status !== "ready") return;
    document.title = `${state.title} | Oluwadamilola (Dammy) Owolabi`;
    const signal = { cancelled: false };
    runScripts(state.scripts, signal).then(() => {
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    });
    return () => {
      signal.cancelled = true;
    };
  }, [state]);

  const next = useMemo(() => {
    if (!slug) return undefined;
    const i = ORDER.findIndex((p) => p.slug === slug);
    return i === -1 ? undefined : ORDER[(i + 1) % ORDER.length];
  }, [slug]);

  const title = state.status === "ready" ? state.title : meta?.title ?? "";
  const description = state.status === "ready" ? state.description : meta?.description ?? "";

  return (
    <article className="mx-auto max-w-6xl px-5 pt-28 pb-16 md:px-8 md:pt-36">
      <a
        className="text-sm font-semibold text-muted-foreground underline decoration-border decoration-2 underline-offset-4 hover:text-foreground"
        href={routes.projects()}
      >
        All projects
      </a>

      <header className={`mt-6 grid gap-8 ${meta?.img ? "md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:items-end" : ""}`}>
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          initial={reduce ? false : { opacity: 0, y: 16 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="display text-[clamp(2.1rem,5.6vw,4.2rem)] [text-wrap:balance]">{title || " "}</h1>
          {description ? <p className="prose-serif mt-4 max-w-[52ch] text-lg text-muted-foreground md:text-xl">{description}</p> : null}
          {meta?.tools.length ? (
            <ul className="mt-5 flex flex-wrap gap-1.5">
              {meta.tools.map((t) => (
                <li className="rounded-md border border-border bg-card px-2 py-0.5 text-xs text-muted-foreground" key={t}>
                  {t}
                </li>
              ))}
            </ul>
          ) : null}
        </motion.div>
        {meta?.img ? (
          <motion.img
            alt=""
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-[4/3] w-full rounded-2xl border border-border object-cover"
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            src={meta.img}
            transition={{ duration: 0.7, delay: 0.1 }}
          />
        ) : null}
      </header>

      <div className="mt-10 h-[2px] bg-foreground md:mt-14" />

      {state.status === "loading" ? (
        <p className="mt-10 text-muted-foreground" role="status">
          Loading the write-up…
        </p>
      ) : null}

      {state.status === "error" ? (
        <div className="mt-10 rounded-2xl border border-border bg-card p-6" role="alert">
          <p className="font-semibold">This write-up didn't load.</p>
          <p className="mt-1 text-muted-foreground">
            {state.message} Reload to try again, or{" "}
            <a className="underline decoration-phase-c decoration-2 underline-offset-4" href={source}>
              read it on the main site
            </a>
            .
          </p>
        </div>
      ) : null}

      {state.status === "ready" ? (
        // The HTML is the site's own build output from the same domain.
        <div className="project-body mt-10" dangerouslySetInnerHTML={{ __html: state.html }} ref={bodyRef} />
      ) : null}

      {next ? (
        <nav aria-label="Next project" className="mt-20 border-t-2 border-foreground pt-6">
          <p className="text-sm text-muted-foreground">Next project</p>
          <a className="group mt-2 block" href={routes.project(next.slug)}>
            <span className="display text-[clamp(1.5rem,3.6vw,2.4rem)] group-hover:text-phase-c">{next.title}</span>
            <span className="prose-serif mt-2 block max-w-[60ch] text-muted-foreground">{next.description}</span>
          </a>
        </nav>
      ) : null}
    </article>
  );
}
