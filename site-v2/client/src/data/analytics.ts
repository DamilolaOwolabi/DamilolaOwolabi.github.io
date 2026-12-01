/**
 * Derived numbers for the Projects Analytics dashboard.
 * Nothing here is hand-entered: every figure is counted from `projects`
 * in profile.ts, so adding a project updates the charts.
 */
import { type Domain, projects, type TechKind } from "./profile";

export const DOMAINS: Domain[] = [
  "Machine learning",
  "Power systems",
  "Data engineering",
  "Web apps",
  "Statistics",
  "Visualization",
  "Hardware",
];

/** How many projects use each technology of a given kind, most used first. */
export function techUsage(kind: TechKind) {
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const tech of project.tech) {
      if (tech.kind !== kind) continue;
      counts.set(tech.name, (counts.get(tech.name) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, projects: count }))
    .sort((a, b) => b.projects - a.projects || a.name.localeCompare(b.name));
}

/** Projects per domain (a project can sit in several domains). */
export function domainCounts() {
  return DOMAINS.map((domain) => ({
    domain,
    count: projects.filter((p) => p.domains.includes(domain)).length,
  }));
}

/** Radar series: share of projects (0 to 100) that touch each domain. */
export function domainCoverage() {
  const total = projects.length;
  const values: Record<string, number> = {};
  for (const { domain, count } of domainCounts()) {
    values[domain] = Math.round((count / total) * 100);
  }
  return values;
}

export const totals = {
  projects: projects.length,
  languages: techUsage("language").length,
  platforms: techUsage("platform").length,
  methods: techUsage("method").length,
};
