import { motion, useScroll, useTransform } from "motion/react";
import MorphicNavbar from "@/components/kokonutui/morphic-navbar";
import SwitchButton from "@/components/kokonutui/switch-button";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { Theme } from "@/hooks/useTheme";
import { routes } from "@/lib/routes";

// Section ids, in page order. Shared by the scroll spy and the navbar.
const SECTION_IDS = ["about", "projects", "analytics", "skills", "contact"];
const NO_SECTIONS: string[] = [];

// Full paths (e.g. /v2/#about) so the same links work from project pages.
const NAV_FULL = {
  [routes.home("about")]: { name: "About" },
  [routes.home("projects")]: { name: "Projects" },
  [routes.home("analytics")]: { name: "Analytics" },
  [routes.home("skills")]: { name: "Skills" },
  [routes.home("contact")]: { name: "Contact" },
};

// Shorter labels so five links fit a 360px phone.
const NAV_SHORT = {
  [routes.home("about")]: { name: "About" },
  [routes.home("projects")]: { name: "Work" },
  [routes.home("analytics")]: { name: "Data" },
  [routes.home("skills")]: { name: "Skills" },
  [routes.home("contact")]: { name: "Contact" },
};

interface Props {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  /** Section to highlight on pages other than home (scroll spy is home-only). */
  activeSection?: string;
}

/**
 * Fixed header: initials on the left, the Kokonut UI morphic navbar in the
 * middle (it folds to the active link after scrolling), and the Kokonut UI
 * theme switch on the right. A Motion scroll value fades in a backdrop
 * once the page moves, so the hero starts clean.
 */
export function SiteHeader({ theme, onThemeChange, activeSection }: Props) {
  const spied = useActiveSection(activeSection ? NO_SECTIONS : SECTION_IDS);
  const active = activeSection ?? spied;
  const roomy = useMediaQuery("(min-width: 640px)");
  const { scrollY } = useScroll();
  const backdrop = useTransform(scrollY, [0, 120], [0, 1]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 border-b border-border bg-background/80 backdrop-blur-md"
        style={{ opacity: backdrop }}
      />
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 md:px-8">
        <a
          aria-label="Home"
          className="display hidden text-xl sm:block"
          href={routes.home()}
        >
          DO
        </a>
        <MorphicNavbar
          activeHref={routes.home(active)}
          className="px-0"
          compact={!roomy}
          items={roomy ? NAV_FULL : NAV_SHORT}
        />
        <SwitchButton
          onThemeChange={onThemeChange}
          showLabel={false}
          size="default"
          theme={theme}
        />
      </div>
    </header>
  );
}
