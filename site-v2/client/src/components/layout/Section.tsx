import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionProps {
  id: string;
  title: string;
  /** One sentence under the title saying what the section shows. */
  lede?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Section shell with the Motion.dev transition used between sections:
 * a conductor-style rule draws across the top as the section arrives, and
 * the heading settles in under it. Runs once per section.
 */
export function Section({ id, title, lede, children, className }: SectionProps) {
  const reduce = useReducedMotion();

  return (
    <section className={cn("mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20", className)} id={id}>
      <motion.div
        className="h-[2px] origin-left bg-foreground"
        initial={reduce ? false : { scaleX: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        viewport={{ once: true, amount: 0.6 }}
        whileInView={{ scaleX: 1 }}
      />
      <motion.header
        className="mt-6 mb-10 grid gap-3 md:mb-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-12"
        initial={reduce ? false : { opacity: 0, y: 18 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        viewport={{ once: true, amount: 0.6 }}
        whileInView={{ opacity: 1, y: 0 }}
      >
        <h2 className="display text-[clamp(2.2rem,6vw,4rem)]">{title}</h2>
        {lede ? (
          <p className="prose-serif max-w-[52ch] self-end text-lg text-muted-foreground">{lede}</p>
        ) : null}
      </motion.header>
      {children}
    </section>
  );
}
