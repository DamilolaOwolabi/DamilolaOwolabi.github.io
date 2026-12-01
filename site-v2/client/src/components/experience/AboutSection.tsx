import { motion, useReducedMotion } from "motion/react";
import { Section } from "@/components/layout/Section";
import { education, experience, publication } from "@/data/profile";

/**
 * About: work history as a vertical feeder (it continues the hero's
 * diagram language), with education and the publication alongside.
 */
export function AboutSection() {
  const reduce = useReducedMotion();

  return (
    <Section
      id="about"
      lede="Three years designing and estimating distribution work, two degrees, and a habit of turning the data from that work into models."
      title="About"
    >
      <div className="grid gap-14 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-16">
        <ol className="relative border-l-2 border-foreground pl-7">
          {experience.map((job, i) => (
            <motion.li
              className="relative pb-10 last:pb-0"
              initial={reduce ? false : { opacity: 0, x: -10 }}
              key={job.org}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              viewport={{ once: true, amount: 0.5 }}
              whileInView={{ opacity: 1, x: 0 }}
            >
              {/* tap marker on the line; the current role is phase-B red */}
              <span
                aria-hidden="true"
                className={`absolute top-1.5 -left-[35px] size-3 rounded-full border-2 border-foreground ${i === 0 ? "bg-phase-b" : "bg-background"}`}
              />
              <p className="text-sm text-muted-foreground">{job.dates}</p>
              <h3 className="mt-1 text-xl font-bold">
                {job.title}, {job.org}
              </h3>
              <p className="prose-serif mt-2 max-w-[60ch] text-muted-foreground">{job.summary}</p>
            </motion.li>
          ))}
        </ol>

        <div className="space-y-10">
          <div>
            <h3 className="text-lg font-bold">Education</h3>
            <ul className="mt-4 space-y-5">
              {education.map((ed) => (
                <li key={ed.degree}>
                  <p className="font-semibold">{ed.degree}</p>
                  <p className="text-sm text-muted-foreground">
                    {ed.school}, {ed.date}
                  </p>
                  <p className="prose-serif mt-1 text-muted-foreground">{ed.note}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-bold">Publication</h3>
            <a
              className="group mt-4 block rounded-lg border border-border p-4 transition-colors hover:border-phase-c"
              href={publication.href}
              rel="noreferrer"
              target="_blank"
            >
              <p className="prose-serif font-semibold group-hover:text-phase-c">{publication.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {publication.journal}, {publication.year}
              </p>
            </a>
          </div>
        </div>
      </div>
    </Section>
  );
}
