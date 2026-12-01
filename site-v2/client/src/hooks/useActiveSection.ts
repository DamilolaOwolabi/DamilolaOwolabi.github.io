import { useEffect, useState } from "react";

/**
 * Scroll spy: returns the id of the section currently nearest the top of the
 * viewport, so the navbar can highlight it.
 */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string>(ids[0] ?? "");

  useEffect(() => {
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top);
          else visible.delete(entry.target.id);
        }
        // Pick the visible section whose top is closest to the header.
        const next = [...visible.entries()].sort(
          (a, b) => Math.abs(a[1]) - Math.abs(b[1])
        )[0];
        if (next) setActive(next[0]);
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids]);

  return active;
}
