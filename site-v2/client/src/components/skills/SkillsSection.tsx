import { motion, useReducedMotion } from "motion/react";
import { Section } from "@/components/layout/Section";
import { projects, skillGroups } from "@/data/profile";

/** How many projects on this page list a skill, so badges can say so. */
function projectCount(skill: string) {
  const key = skill.toLowerCase();
  return projects.filter((p) => p.tech.some((t) => t.name.toLowerCase() === key)).length;
}

/**
 * Skills as badges, grouped. Each badge springs on hover (Motion), and
 * badges that show up in projects carry the project count.
 */
export function SkillsSection() {
  const reduce = useReducedMotion();

  return (
    <Section
      id="skills"
      lede="The tools I use at work and in projects. A number on a badge means it appears in that many projects above."
      title="Skills"
    >
      <div className="grid gap-10 md:grid-cols-2 md:gap-x-16">
        {skillGroups.map((group, gi) => (
          <div key={group.name}>
            <h3 className="text-lg font-bold">{group.name}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {group.items.map((skill, i) => {
                const count = projectCount(skill);
                return (
                  <motion.li
                    className="flex cursor-default items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium"
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    key={skill}
                    transition={{ type: "spring", stiffness: 400, damping: 26, delay: reduce ? 0 : gi * 0.05 + i * 0.03 }}
                    viewport={{ once: true, amount: 0.8 }}
                    whileHover={reduce ? undefined : { y: -2, borderColor: "var(--phase-c)" }}
                    whileInView={{ opacity: 1, y: 0 }}
                  >
                    {skill}
                    {count > 0 ? (
                      <span
                        aria-label={`used in ${count} projects`}
                        className="grid size-5 place-items-center rounded-full bg-foreground text-[11px] font-bold text-background"
                      >
                        {count}
                      </span>
                    ) : null}
                  </motion.li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
