import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
// Bklit UI chart components (installed as source from the @bklit registry).
import { Bar } from "@/components/charts/bar";
import { BarChart } from "@/components/charts/bar-chart";
import { BarYAxis } from "@/components/charts/bar-y-axis";
import { Grid } from "@/components/charts/grid";
import { RadarArea } from "@/components/charts/radar-area";
import { RadarAxis } from "@/components/charts/radar-axis";
import { RadarChart } from "@/components/charts/radar-chart";
import { RadarGrid } from "@/components/charts/radar-grid";
import { RadarLabels } from "@/components/charts/radar-labels";
import { Ring } from "@/components/charts/ring";
import { RingCenter } from "@/components/charts/ring-center";
import { RingChart } from "@/components/charts/ring-chart";
import { ChartTooltip } from "@/components/charts/tooltip";
import { Section } from "@/components/layout/Section";
import { DOMAINS, domainCounts, domainCoverage, techUsage, totals } from "@/data/analytics";
import type { TechKind } from "@/data/profile";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

const TABS: { kind: TechKind; label: string }[] = [
  { kind: "language", label: "Languages" },
  { kind: "platform", label: "Platforms" },
  { kind: "method", label: "Methods" },
];

/** One colour per ring, innermost first; the legend uses the same list. */
const RING_COLORS = ["var(--phase-b)", "var(--phase-c)", "var(--chart-3)", "var(--chart-4)", "var(--muted-foreground)"];

/** Panel shell shared by the three charts. */
function Panel({ title, note, className, children }: { title: string; note: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 md:p-7", className)}>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{note}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

/**
 * Projects Analytics: three Bklit UI charts, all computed live from the
 * project list in data/profile.ts.
 *  - Bar chart: how many projects use each language, platform, or method.
 *  - Ring chart: projects per domain (hover a ring to read it).
 *  - Radar: the share of projects that touch each domain.
 */
export function AnalyticsSection() {
  const [kind, setKind] = useState<TechKind>("language");
  const reduce = useReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");

  const usage = techUsage(kind);
  // Top five domains for the rings; seven rings get too thin on a phone.
  const rings = domainCounts()
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map((d) => ({ label: d.domain, value: d.count, maxValue: totals.projects }));
  const radarMetrics = DOMAINS.map((d) => ({ key: d, label: d }));
  const radarData = [{ label: "Share of projects", values: domainCoverage() }];

  return (
    <Section
      id="analytics"
      lede={`Counted from the ${totals.projects} projects above: ${totals.languages} languages, ${totals.platforms} platforms, and ${totals.methods} modelling or analysis methods. Add a project and these update on their own.`}
      title="Projects analytics"
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Panel note="Number of projects that use each one. Hover or tap a bar for the count." title="Tech stack">
          {/* Segmented control; the pill slides between tabs with Motion. */}
          <div aria-label="Choose what to count" className="mb-4 inline-flex rounded-full border border-border p-1" role="tablist">
            {TABS.map((t) => (
              <button
                aria-selected={kind === t.kind}
                className={cn(
                  "relative rounded-full px-3.5 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-phase-c",
                  kind === t.kind ? "text-background" : "text-muted-foreground hover:text-foreground"
                )}
                key={t.kind}
                onClick={() => setKind(t.kind)}
                role="tab"
                type="button"
              >
                {kind === t.kind ? (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-foreground"
                    layoutId="analytics-tab"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                  />
                ) : null}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>

          {/* key remounts the chart so Bklit replays its grow animation */}
          <BarChart
            aspectRatio={wide ? "16 / 9" : "1 / 1"}
            data={usage}
            key={kind}
            margin={{ top: 4, right: 12, bottom: 8, left: wide ? 150 : 128 }}
            orientation="horizontal"
            xDataKey="name"
          >
            <Grid fadeVertical horizontal={false} vertical />
            <Bar dataKey="projects" fill="var(--phase-c)" lineCap={4} showValue valueLabelPosition="top" />
            <BarYAxis showAllLabels />
            <ChartTooltip showCrosshair={false} />
          </BarChart>
        </Panel>

        <Panel note="Projects per domain, out of all projects. Hover or tap a ring." title="Where the work sits">
          <div className="mx-auto aspect-square w-full max-w-[340px]">
            <RingChart baseInnerRadius={wide ? 62 : 52} data={rings} ringGap={5} strokeWidth={wide ? 13 : 11}>
              {rings.map((r, i) => (
                <Ring color={RING_COLORS[i]} index={i} key={r.label} />
              ))}
              {/* A project can sit in several domains, so the idle centre shows
                  the project total rather than the sum of the rings. */}
              <RingCenter defaultLabel="projects in total" total={totals.projects} />
            </RingChart>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
            {rings.map((r, i) => (
              <li className="flex items-center gap-2" key={r.label}>
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: RING_COLORS[i] }}
                />
                <span className="text-muted-foreground">{r.label}</span>
                <span className="ml-auto font-semibold tabular-nums">{r.value}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          className="lg:col-span-2"
          note="Percent of projects that touch each domain. Most projects sit in two or three, so the shares add up to more than 100."
          title="Domain coverage"
        >
          <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <ol className="order-2 space-y-3 md:order-1">
            {Object.entries(domainCoverage())
              .sort((a, b) => b[1] - a[1])
              .map(([domain, pct]) => (
                <li key={domain}>
                  <div className="flex justify-between text-sm">
                    <span>{domain}</span>
                    <span className="font-semibold tabular-nums">{pct}%</span>
                  </div>
                  {/* Motion fills each bar as the panel scrolls in. */}
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className="h-full origin-left rounded-full bg-phase-c"
                      initial={reduce ? false : { scaleX: 0 }}
                      style={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                      viewport={{ once: true }}
                      whileInView={{ scaleX: 1 }}
                    />
                  </div>
                </li>
              ))}
          </ol>
          <div className="order-1 mx-auto aspect-square w-full max-w-[440px] md:order-2">
            <RadarChart data={radarData} margin={wide ? 80 : 64} metrics={radarMetrics}>
              <RadarGrid />
              <RadarAxis />
              <RadarLabels fontSize={wide ? 12 : 10} offset={14} />
              <RadarArea color="var(--phase-c)" index={0} />
            </RadarChart>
          </div>
          </div>
        </Panel>
      </div>
    </Section>
  );
}
