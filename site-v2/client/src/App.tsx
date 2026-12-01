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
import { parseRoute } from "@/lib/routes";

// The charts (Bklit UI + d3) are the heaviest part of the home page, so they
// load in their own chunk after the first paint instead of blocking the hero.
const AnalyticsSection = lazy(() =>
  import("@/components/analytics/AnalyticsSection").then((m) => ({ default: m.AnalyticsSection }))
);
// Project pages and the index are separate chunks; the home page never loads them.
const ProjectPage = lazy(() => import("@/pages/ProjectPage").then((m) => ({ default: m.ProjectPage })));
const ProjectsIndexPage = lazy(() =>
  import("@/pages/ProjectsIndexPage").then((m) => ({ default: m.ProjectsIndexPage }))
);

// Each route is its own folder with an index.html, so the path is read once.
const route = parseRoute(window.location.pathname);

function Page() {
  switch (route.kind) {
    case "project":
      return <ProjectPage slug={route.slug} source={`/projects/${route.slug}/`} />;
    case "page":
      return <ProjectPage source={`/${route.page}/`} />;
    case "projects":
      return <ProjectsIndexPage />;
    default:
      return (
        <>
          <Hero />
          <AboutSection />
          <ProjectsSection />
          <Suspense fallback={<div className="min-h-[60vh]" id="analytics" />}>
            <AnalyticsSection />
          </Suspense>
          <SkillsSection />
          <ContactSection />
        </>
      );
  }
}

/**
 * Page shell. MotionConfig with reducedMotion="user" makes every Motion
 * animation respect the OS "reduce motion" setting; the Anime.js effects
 * check the same setting themselves.
 */
export default function App() {
  const { theme, setTheme } = useTheme();
  const isHome = route.kind === "home";

  return (
    <MotionConfig reducedMotion="user">
      <a
        className="sr-only z-[60] rounded-md bg-foreground px-3 py-2 text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        href="#main"
      >
        Skip to content
      </a>
      <SiteHeader activeSection={isHome ? undefined : "projects"} onThemeChange={setTheme} theme={theme} />
      <main id="main">
        <Suspense fallback={<div className="min-h-screen" />}>
          <Page />
        </Suspense>
      </main>
      <Footer />
    </MotionConfig>
  );
}
