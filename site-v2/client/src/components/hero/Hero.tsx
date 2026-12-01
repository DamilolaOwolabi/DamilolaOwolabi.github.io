import { animate, createScope, splitText, stagger } from "animejs";
import { useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import SlideTextButton from "@/components/kokonutui/slide-text-button";
import { profile } from "@/data/profile";
import { FeederDiagram } from "./FeederDiagram";

/**
 * Hero: the name set in expanded Archivo, revealed letter by letter with
 * Anime.js (each line clips its letters so they rise out of a baseline),
 * then the supporting copy settles in, then the feeder diagram draws.
 * This is the page's one orchestrated load moment.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  useLayoutEffect(() => {
    // useLayoutEffect runs before paint, so the hidden start state never flashes.
    if (!root.current || reduceMotion) return;

    const scope = createScope({ root: root.current }).add(() => {
      // Split each name line into characters; accessible: true keeps the
      // full word readable to screen readers.
      const lines = root.current!.querySelectorAll<HTMLElement>(".hero-name-line");
      const chars = [...lines].flatMap((line) => splitText(line, { chars: true, accessible: true }).chars);

      animate(chars, {
        y: ["105%", "0%"],
        duration: 1000,
        ease: "outExpo",
        delay: stagger(38),
      });

      animate(".hero-fade", {
        opacity: [0, 1],
        y: [14, 0],
        duration: 700,
        ease: "outQuad",
        delay: stagger(90, { start: 450 }),
      });
    });

    return () => scope.revert();
  }, [reduceMotion]);

  const [first, ...rest] = profile.name.split(" ");

  return (
    <section
      className="mx-auto max-w-6xl px-5 pt-28 pb-8 md:px-8 md:pt-40 md:pb-12"
      id="top"
      ref={root}
    >
      {/* "Oluwadamilola" is ~8.8em wide in expanded Archivo; 8.2vw (max 7rem) keeps it on one line from 320px phones to wide screens. */}
      <h1 className="display text-[clamp(1.9rem,8.2vw,7rem)] whitespace-nowrap">
        {/* overflow-clip on each line hides letters until they rise into place */}
        <span className="hero-name-line block overflow-clip pb-[0.06em]">{first}</span>
        <span className="hero-name-line block overflow-clip pb-[0.06em]">{rest.join(" ")}</span>
      </h1>

      <div className="mt-8 grid gap-8 md:mt-12 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-16">
        <div>
          <p className="hero-fade text-lg font-semibold md:text-xl">
            {profile.nickname} to most people. {profile.role}, {profile.location}.
          </p>
          <p className="hero-fade prose-serif mt-3 max-w-[38ch] text-xl text-muted-foreground md:text-2xl">
            {profile.intro}
          </p>
        </div>

        <div className="flex flex-col justify-end gap-5">
          <p className="hero-fade max-w-[42ch] text-sm text-muted-foreground">
            <span aria-hidden="true" className="mr-2 inline-block size-2 rounded-full bg-phase-b align-middle" />
            {profile.status}
          </p>
          <div className="hero-fade flex flex-wrap gap-3">
            <SlideTextButton animateIn={false} className="tracking-normal md:min-w-0" href="#projects" hoverText="Scroll to projects" text="See projects" />
            <SlideTextButton animateIn={false} className="tracking-normal md:min-w-0" href="#contact" hoverText="Open the form" text="Get in touch" variant="ghost" />
          </div>
        </div>
      </div>

      <figure className="mt-16 md:mt-24">
        <FeederDiagram />
        <figcaption className="hero-fade mt-4 text-sm text-muted-foreground">
          My path so far, drawn as a feeder. Each tap is a role or degree; the red one is where I am now.
        </figcaption>
      </figure>
    </section>
  );
}
