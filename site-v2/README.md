# Oluwadamilola (Dammy) Owolabi: portfolio v2

> **In this repo:** this folder is the source for [damilolaowolabi.github.io/v2/](https://damilolaowolabi.github.io/v2/).
> Jekyll ignores it (`site-v2/` is in `_config.yml`'s `exclude`). The built files are committed in `/v2/` at the repo root
> and deployed as-is by the normal Pages workflow. The old `/new/` address redirects to `/v2/`.
>
> **To update v2** after editing anything in `site-v2/client/src`:
>
> ```bash
> cd site-v2/client
> npm ci
> npm run build:pages   # rebuilds ../../v2 (base /v2/, contact form in "email me" mode)
> ```
>
> Then commit both `site-v2/` and `v2/`. Bundles are named `*.min.js` so the site's `jekyll-terser` plugin skips them,
> and `v2/*` is excluded from `jekyll-minifier`, so the build ships byte-for-byte.

## How project pages work

Project write-ups live in one place: `/_projects/*.md` in the Jekyll site. v2 does not copy them.

- **At build time**, `scripts/gen-content.mjs` reads the front matter of every project (title, description, cover image,
  tools, series) into `src/data/projectIndex.generated.json`. It also copies the CSS for the interactive widgets out of
  `/_sass/_custom.scss` into `src/styles/legacy.generated.css`. Both files are generated; don't edit them.
- **`scripts/route-pages.mjs`** gives every route its own folder with an `index.html` (`/v2/projects/<name>/`,
  `/v2/projects/`, `/v2/grid/`, `/v2/tools/`), so each URL works on reload and when shared.
- **At runtime**, `src/pages/ProjectPage.tsx` fetches the page Jekyll already built (e.g. `/projects/Wind_Energy_MARL/`),
  takes its `<article>`, and renders it in the v2 design. It then re-runs the write-up's own scripts, so the eShop
  explorer, the DS 7333 labs, the grid dashboard and the calculator all work. Links to other projects are rewritten to
  their v2 pages.

So **to edit a project, edit `/_projects/<name>.md` as usual.** After the next deploy, both sites show the change. Only
re-run `npm run build:pages` when you add or rename a project, or change its title, description, cover or tools,
because those come from the build-time index.

In `npm run dev`, Vite proxies `/projects`, `/grid`, `/tools` and `/assets` to the live site, so project pages show
the published write-ups. Open http://localhost:5173/v2/.

## Stack

| Concern | Tool | Where |
| --- | --- | --- |
| Build and dev server | Vite 8, React 19, TypeScript | `client/` |
| Styling | Tailwind CSS v4 with CSS-variable tokens (light and dark) | `client/src/index.css` |
| Section transitions, hover, layout animation | [Motion](https://motion.dev) (`motion/react`) | `Section.tsx`, `ProjectsSection.tsx`, `SkillsSection.tsx`, header |
| Hero text reveal, feeder drawing, scroll-triggered card effects | [Anime.js v4](https://animejs.com) | `Hero.tsx`, `FeederDiagram.tsx`, `ProjectCard.tsx` |
| Navbar, theme toggle, buttons, submit button | [Kokonut UI](https://kokonutui.com) (shadcn registry) | `client/src/components/kokonutui/` |
| Analytics charts | [Bklit UI](https://ui.bklit.com) (shadcn registry) | `client/src/components/charts/` |
| Contact API | Express 5, `node:sqlite` (built into Node, no native build) | `server/` |

There are no Tailwind `animate-*` utilities anywhere. Kokonut's particle button used `animate-spin`, and I replaced it with a Motion rotation. `tw-animate-css` is removed.

## Requirements

- Node.js **22.13 or newer**. The server uses the built-in `node:sqlite` module. Check with `node -v`.
- npm 10+

## Run it locally

```bash
# 1. Install everything (root, client, server)
npm run setup

# 2. Create the server's env file and set an admin token
cp server/.env.example server/.env
#    then edit server/.env and set ADMIN_TOKEN to a long random string

# 3. Start the API (:8787) and the site (:5173) together
npm run dev
```

Open http://localhost:5173/v2/. Vite forwards `/api/*` to the API, so the contact form works with no extra setup.

Other commands:

```bash
npm test          # API tests (Node's built-in test runner)
npm run build     # production build of the site into client/dist
npm start         # run the API; it also serves client/dist if it exists
```

## Reading messages

Messages are saved to `server/data/messages.db`. To read them:

```bash
curl http://localhost:8787/api/messages -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# mark one as read
curl -X PATCH http://localhost:8787/api/messages/1/read -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/health` | Liveness check |
| POST | `/api/contact` | JSON `{ name, email, message }`. 201 on success, 422 with per-field errors, 429 after 5 posts per 10 minutes per IP |
| GET | `/api/messages?limit=&offset=` | Requires the admin token |
| PATCH | `/api/messages/:id/read` | Requires the admin token |

Spam protection: a hidden honeypot field (bots fill it, and the message is silently dropped), a per-IP rate limit, a 20 KB body cap, and length checks. IP addresses are stored only as a truncated SHA-256 hash.

## Deploying

**Option A: one service (simplest).** Deploy the whole repo to a Node host such as Render, Railway, or Fly.io.

- Build command: `npm run setup && npm run build`
- Start command: `npm start`
- Env vars: `ADMIN_TOKEN`, and `DB_PATH` pointing at a **persistent disk** (for example `/var/data/messages.db`). Without a persistent disk the database resets on every deploy.

The API serves the built site and the API from the same origin. Project pages load their write-ups from the Jekyll
site, so they only work when v2 is served from the same domain as that site (Option B).

**Option B: keep GitHub Pages for the site.** GitHub Pages can't run a server, so host only `server/` on a Node host and:

1. On the API host, set `CORS_ORIGINS=https://damilolaowolabi.github.io`.
2. Build the site with the API address: `VITE_API_URL=https://your-api.example.com npm run build`.
3. Publish `client/dist` to GitHub Pages.

## Editing content

All copy lives in **`client/src/data/profile.ts`**: name, intro, milestones on the feeder, experience, projects, skills, and links. The analytics dashboard is computed from the `projects` array in `client/src/data/analytics.ts`, so adding or editing a project updates every chart and count.

Each project has `domains` (used by the filter, ring, and radar) and `tech` entries tagged `language`, `platform`, or `method` (used by the bar chart). `metrics` count up when the card scrolls into view.

## Adding more Kokonut UI or Bklit UI components

Both libraries are shadcn registries: components are copied into the repo as source rather than installed from npm. The registries are already set up in `client/components.json`:

```bash
cd client
npx shadcn@latest add @kokonutui/<component>   # e.g. @kokonutui/card-stack
npx shadcn@latest add @bklit/<chart>           # e.g. @bklit/line-chart
```

Edits I made to installed components are marked with `Portfolio edit` or `Vite port` comments:

- `morphic-navbar.tsx` and `slide-text-button.tsx`: removed `next/link` and `next/navigation`, since this is Vite and not Next.js. The navbar takes an `activeHref` prop fed by a scroll spy.
- `morphic-navbar.tsx`, `switch-button.tsx`, `slide-text-button.tsx`: zinc, black, and orange colours replaced with the site's tokens.
- `particle-button.tsx`: `animate-spin` replaced with a Motion rotation.
- `bar-y-axis.tsx`: label width follows the chart margin so longer names fit.
- `ring-center.tsx`: added a `total` prop, because a project can be in several domains and the sum of the rings would overcount.

Re-running `shadcn add --overwrite` on these files will undo those edits.

## Project structure

```
portfolio/
├── package.json                 # root scripts: setup, dev, build, start, test
├── client/                      # React + Vite site
│   ├── components.json          # shadcn config with @kokonutui and @bklit registries
│   ├── index.html               # sets the theme class before first paint
│   ├── vite.config.ts           # Tailwind plugin, @ alias, /api dev proxy
│   └── src/
│       ├── App.tsx              # page composition; charts lazy-loaded
│       ├── index.css            # Tailwind import + design tokens (light/dark)
│       ├── data/
│       │   ├── profile.ts       # all content
│       │   └── analytics.ts     # chart data derived from projects
│       ├── hooks/               # useTheme, useActiveSection, useMediaQuery
│       ├── lib/                 # api client, cn()
│       └── components/
│           ├── hero/            # Hero (Anime.js text reveal), FeederDiagram (Anime.js SVG draw)
│           ├── layout/          # SiteHeader, Section (Motion transitions), Footer
│           ├── experience/      # About: work timeline, education, publication
│           ├── projects/        # filterable grid; ProjectCard (scroll-triggered Anime.js)
│           ├── analytics/       # Bklit bar, ring, and radar charts
│           ├── skills/          # skill badges
│           ├── contact/         # form + Kokonut particle button
│           ├── kokonutui/       # Kokonut UI source
│           ├── charts/          # Bklit UI source
│           └── ui/              # shadcn button (used by the particle button)
└── server/                      # Express + SQLite contact API
    ├── .env.example
    ├── src/
    │   ├── index.js             # entry: open DB, listen, graceful shutdown
    │   ├── app.js               # routes, admin auth, CORS, static hosting
    │   ├── db.js                # node:sqlite schema and queries
    │   ├── validate.js          # field validation with per-field messages
    │   └── rateLimit.js         # in-memory per-IP limiter
    └── test/contact.test.js
```

## Accessibility and motion

- Every Motion animation respects the OS "reduce motion" setting through `<MotionConfig reducedMotion="user">`. The Anime.js effects check the same setting and skip themselves.
- Includes a skip link, visible focus rings, `aria-pressed` on the filters, live regions for the form status, and field errors tied to inputs with `aria-describedby`.
- The theme follows the OS setting until you toggle it. Your choice is saved in `localStorage`.
