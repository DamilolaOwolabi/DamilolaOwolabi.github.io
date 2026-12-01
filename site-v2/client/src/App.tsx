import { MotionConfig } from "motion/react";
import { lazy, Suspense } from "react";
import { ContactSection } from "@/components/contact/ContactSection";
import { AboutSection } from "@/components/experience/AboutSection";
import { Hero } from "@/components/hero/Hero";
import { Footer } from "@/components/layout/Footer";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ProjectsSection } from "@/components/projects/ProjectsSection";
import { SkillsSection } from "@/components/skills/SkillsSection";
import { useTheme } from "@/hooks/useTheme";

// The charts (Bklit UI + d3) are the heaviest part of the page, so they load
// in their own chunk after the first paint instead of blocking the hero.
const AnalyticsSection = lazy(() =>
  import("@/components/analytics/AnalyticsSection").then((m) => ({ default: m.AnalyticsSection }))
);

/**
 * Page composition. MotionConfig with reducedMotion="user" makes every
 * Motion animation respect the OS "reduce motion" setting; the Anime.js
 * effects check the same setting themselves.
 */
export default function App() {
  const { theme, setTheme } = useTheme();

  return (
    <MotionConfig reducedMotion="user">
      <a
        className="sr-only z-[60] rounded-md bg-foreground px-3 py-2 text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        href="#about"
      >
        Skip to content
      </a>
      <SiteHeader onThemeChange={setTheme} theme={theme} />
      <main>
        <Hero />
        <AboutSection />
        <ProjectsSection />
        <Suspense fallback={<div className="min-h-[60vh]" id="analytics" />}>
          <AnalyticsSection />
        </Suspense>
        <SkillsSection />
        <ContactSection />
      </main>
      <Footer />
    </MotionConfig>
  );
}
