import { animate, createScope, onScroll, svg } from "animejs";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import type { Metric, Project } from "@/data/profile";
import { cn } from "@/lib/utils";

/** Formats a metric's final value, e.g. 17181 -> "17,181", 34.3 -> "34.3%". */
function formatMetric(m: Metric, value = m.value) {
  const n = value.toLocaleString("en-US", {
    minimumFractionDigits: m.decimals ?? 0,
    maximumFractionDigits: m.decimals ?? 0,
  });
  return `${m.prefix ?? ""}${n}${m.suffix ?? ""}`;
}

/**
 * One project. Two kinds of motion:
 *  - Anime.js, scroll-triggered: when the card enters the viewport its top
 *    conductor line draws to the tap point and each metric counts up.
 *  - Motion.dev, on hover: the card lifts and the tap point turns red.
 */
export function ProjectCard({ project }: { project: Project }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!ref.current || reduce) return;
    const card = ref.current;

    const scope = createScope({ root: card }).add(() => {
      // Build the animations paused, then start them once when the card's
      // top passes 85% of the viewport height (Anime.js scroll observer).
      const anims = [
        animate(svg.createDrawable(".card-line"), {
          draw: ["0 0", "0 1"],
          duration: 900,
          ease: "inOutQuad",
          autoplay: false,
        }),
      ];

      card.querySelectorAll<HTMLElement>("[data-metric]").forEach((el, i) => {
        const metric = project.metrics?.[i];
        if (!metric) return;
        const counter = { v: 0 };
        el.textContent = formatMetric(metric, 0);
        anims.push(
          animate(counter, {
            v: metric.value,
            duration: 1400,
            delay: 200 + i * 120,
            ease: "outExpo",
            autoplay: false,
            onUpdate: () => {
              el.textContent = formatMetric(metric, counter.v);
            },
            // Land exactly on the real figure (easing can stop a hair short).
            onComplete: () => {
              el.textContent = formatMetric(metric);
            },
          })
        );
      });

      onScroll({
        target: card,
        enter: "bottom-=15% top",
        repeat: false,
        onEnter: () => anims.forEach((a) => a.play()),
      });
    });
    return () => scope.revert();
  }, [project, reduce]);

  return (
    <motion.article
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "group relative flex flex-col rounded-2xl border border-border bg-card p-6 md:p-7",
        project.featured && "md:col-span-2 md:p-9"
      )}
      exit={{ opacity: 0, scale: 0.97 }}
      initial={reduce ? false : { opacity: 0, scale: 0.97 }}
      layout={!reduce}
      ref={ref}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      whileHover={reduce ? undefined : { y: -4 }}
    >
      {/* Conductor line with a tap point; drawn by Anime.js on scroll. */}
      <svg aria-hidden="true" className="mb-5 h-3 w-[calc(100%-0.75rem)] overflow-visible text-foreground" preserveAspectRatio="none" viewBox="0 0 100 12">
        <path className="card-line" d="M0 6 H100" fill="none" stroke="currentColor" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </svg>
      <span
        aria-hidden="true"
        className="absolute top-[29px] right-6 size-2.5 rounded-full bg-phase-c transition-colors duration-300 group-hover:bg-phase-b md:right-7"
      />

      <p className="text-sm text-muted-foreground">{project.domains.join(", ")}</p>
      <h3
        className={cn(
          "mt-2 font-bold leading-tight",
          project.featured ? "display text-[clamp(1.8rem,3.6vw,2.8rem)]" : "text-xl"
        )}
      >
        {project.title}
      </h3>
      <p className={cn("prose-serif mt-3 text-muted-foreground", project.featured ? "max-w-[62ch] text-lg" : "")}>
        {project.blurb}
      </p>

      {project.metrics?.length ? (
        <dl className={cn("mt-6 grid gap-4", project.featured ? "grid-cols-3" : "grid-cols-2")}>
          {project.metrics.map((m) => (
            <div key={m.label}>
              <dt className="sr-only">{m.label}</dt>
              <dd
                className={cn("display tabular-nums", project.featured ? "text-[clamp(1.6rem,4vw,2.6rem)]" : "text-2xl")}
                data-metric=""
              >
                {formatMetric(m)}
              </dd>
              <dd aria-hidden="true" className="mt-1 text-sm text-muted-foreground">
                {m.label}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
        <ul className="flex flex-wrap gap-1.5">
          {project.tech.map((t) => (
            <li className="rounded-md border border-border px-2 py-0.5 text-xs text-muted-foreground" key={t.name}>
              {t.name}
            </li>
          ))}
        </ul>
        <a
          className="text-sm font-semibold underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-phase-c focus-visible:decoration-phase-c"
          href={project.href}
          rel="noreferrer"
          target="_blank"
        >
          Read the write-up<span className="sr-only">: {project.title}</span>
        </a>
      </div>
    </motion.article>
  );
}
