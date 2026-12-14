# Arena of Valor — Under the Hood

A bilingual (**English / Vietnamese**) interactive technical blog built with [Astro](https://astro.build/) and MDX, documenting how a 5v5 mobile MOBA works under the hood—from unpacking `XAPK` / `Oodle` / `IL2CPP` binaries and decrypting `AssetBundle`s to 66 ms lockstep networking, navmesh & Fog of War simulation, anti-cheat protections, and read-only `/proc/<pid>/mem` observation.

## Features

- **18 Bilingual Chapters (`EN` & `VI`):** Full English (`/`) and Vietnamese (`/vi/`) editions with a one-click language switcher in the top bar.
- **Pure-Scroll Editorial Landing Page:** Full-viewport cover, animated telemetry counters, 5-stage architecture spine, annotated 5v5 terrain & navmesh exhibit, and chapter index.
- **Interactive Chapter Diagrams & Demos:** Custom Astro components including `LockstepTickDemo`, `Navmesh3DDemo`, `NavmeshWallSlideDemo`, `ReplaySyncDemo`, `FogOfWarDemo`, `CrypticXorDemo`, `DataTableDecodeDemo`, `SkillCooldownDemo`, `StatScalingDemo`, and `MatchScoreboardDemo`.
- **Editorial Reading Experience:**
  - Warm Paper & Night Ink themes.
  - Collapsible chapter sidebar on desktop and slide-over drawer on mobile (`<= 820px`).
  - Scrollable "On this page" section rail (`toc-rail`) and top reading progress bar.
  - Instant client-side chapter & keyword search (`Ctrl/Cmd + K`) powered by `/search-index.json` and `/vi/search-index.json`.
  - Inline dotted jargon tooltips (`src/lib/jargon.ts`).

## Project Structure

```text
Blogs/
├── public/
│   ├── favicon.png
│   ├── images/
│   │   ├── assets/          # Extracted avatars, 5v5 terrain map, skin posters
│   │   └── heroes/          # Hero portrait icons for replay demos
│   └── replays/             # Sample match replay JSON
├── src/
│   ├── components/          # HomePage, diagrams, and interactive demos
│   ├── content/
│   │   ├── aov/             # 18 English MDX chapters
│   │   └── aov-vi/          # 18 Vietnamese MDX chapters
│   ├── layouts/
│   │   └── DocLayout.astro  # Shell, header, drawer, search modal, TOC rail
│   ├── lib/
│   │   ├── i18n.ts          # EN/VI UI strings, section labels, route helpers
│   │   ├── jargon.ts        # Hover/focus/click glossary tooltips
│   │   └── nav.ts           # Section grouping and prev/next navigation
│   ├── pages/
│   │   ├── index.astro
│   │   ├── search-index.json.ts
│   │   ├── aov/[...slug].astro
│   │   └── vi/              # Vietnamese routes (/vi, /vi/aov/..., /vi/search-index.json)
│   └── styles/
│       ├── tokens.css       # Warm Paper & Night Ink CSS variables
│       └── global.css       # Layout, editorial prose, responsive & print-zine styles
├── astro.config.mjs
├── package.json
└── vercel.json
```

## Local Development

```bash
npm install
npm run dev
```

Build the static site into `dist/`:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Deployment (Vercel)

This repository includes `vercel.json` configured for Astro (`buildCommand: "npm run build"`, `outputDirectory: "dist"`). Import the repository in the Vercel dashboard and deploy from `main`.
