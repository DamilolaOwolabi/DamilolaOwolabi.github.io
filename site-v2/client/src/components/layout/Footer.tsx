import { profile } from "@/data/profile";

/** Quiet footer: name, location, and the year. */
export function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-5 pt-10 pb-14 md:px-8">
      <div className="flex flex-col gap-2 border-t-2 border-foreground pt-6 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p>
          {profile.fullName}, {profile.location}
        </p>
        <p>Built with React, Tailwind, Motion, Anime.js, Kokonut UI, and Bklit UI. {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
