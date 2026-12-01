import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Section } from "@/components/layout/Section";
import { DOMAINS } from "@/data/analytics";
import { type Domain, projects } from "@/data/profile";
import { cn } from "@/lib/utils";
import { ProjectCard } from "./ProjectCard";

type Filter = Domain | "All";

/**
 * Projects grid with a domain filter. Motion's layout animations slide the
 * remaining cards into place when the filter changes, and the active chip's
 * background glides between options with a shared layoutId.
 */
export function ProjectsSection() {
  const [filter, setFilter] = useState<Filter>("All");

  // Only offer filters that have at least one project.
  const filters: Filter[] = ["All", ...DOMAINS.filter((d) => projects.some((p) => p.domains.includes(d)))];
  const shown = useMemo(
    () => (filter === "All" ? projects : projects.filter((p) => p.domains.includes(filter))),
    [filter]
  );

  return (
    <Section
      id="projects"
      lede="Grid and energy work first, then the machine learning, statistics, and web projects from SMU and Texas A&M."
      title="Projects"
    >
      <LayoutGroup>
        <div aria-label="Filter projects by domain" className="-mx-5 mb-8 flex gap-1.5 overflow-x-auto px-5 pb-2 md:mx-0 md:flex-wrap md:px-0" role="group">
          {filters.map((f) => (
            <button
              aria-pressed={filter === f}
              className={cn(
                "relative shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-phase-c",
                filter === f ? "text-background" : "text-muted-foreground hover:text-foreground"
              )}
              key={f}
              onClick={() => setFilter(f)}
              type="button"
            >
              {filter === f ? (
                <motion.span
                  className="absolute inset-0 rounded-full bg-foreground"
                  layoutId="project-filter"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              ) : null}
              <span className="relative">{f}</span>
            </button>
          ))}
        </div>

        <motion.div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" layout>
          <AnimatePresence>
            {shown.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        Showing {shown.length} of {projects.length} projects.
      </p>
    </Section>
  );
}
