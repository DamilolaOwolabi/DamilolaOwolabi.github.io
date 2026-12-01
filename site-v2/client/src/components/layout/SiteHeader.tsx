import { motion, useScroll, useTransform } from "motion/react";
import MorphicNavbar from "@/components/kokonutui/morphic-navbar";
import SwitchButton from "@/components/kokonutui/switch-button";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { Theme } from "@/hooks/useTheme";

// Section ids, in page order. Shared by the scroll spy and the navbar.
const SECTION_IDS = ["about", "projects", "analytics", "skills", "contact"];

const NAV_FULL = {
  "#about": { name: "About" },
  "#projects": { name: "Projects" },
  "#analytics": { name: "Analytics" },
  "#skills": { name: "Skills" },
  "#contact": { name: "Contact" },
};

// Shorter labels so five links fit a 360px phone.
const NAV_SHORT = {
  "#about": { name: "About" },
  "#projects": { name: "Work" },
  "#analytics": { name: "Data" },
  "#skills": { name: "Skills" },
  "#contact": { name: "Contact" },
};

interface Props {
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
}

/**
 * Fixed header: initials on the left, the Kokonut UI morphic navbar in the
 * middle (it folds to the active link after scrolling), and the Kokonut UI
 * theme switch on the right. A Motion scroll value fades in a backdrop
 * once the page moves, so the hero starts clean.
 */
export function SiteHeader({ theme, onThemeChange }: Props) {
  const active = useActiveSection(SECTION_IDS);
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
          aria-label="Back to top"
          className="display hidden text-xl sm:block"
          href="#top"
        >
          DO
        </a>
        <MorphicNavbar
          activeHref={`#${active}`}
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
