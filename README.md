# LincolnPrincePortfolio

Personal portfolio of Lincoln Prince Hlabiswana. *Beyond the Code. Into the Future.*

## Run it

Needs Node.js 22 or newer.

```bash
npm install
npm run dev        # development server, http://localhost:5173
npm test           # unit tests
npm run build      # type check + production build into dist/
npm run preview    # serve the production build
```

Deploy by uploading `dist/` to any static host (Netlify, Vercel, GitHub Pages and so on).

## Before you publish

1. **Contact:** copy `.env.example` to `.env.local`, fill it in, rebuild. With an endpoint the form sends
   directly; with only an email it opens the visitor's mail app; with neither it offers "Copy message".
2. **Projects:** review `src/content/projects.ts`. Chikwanha needs its status and technologies.
   Confirm the LINOVA and Broo-Buddie details are current and OK to be public.
3. **Screenshots:** add files to `public/projects/` and list them in `screenshots` (`src: 'projects/x.webp'`).
4. **Links:** set `githubUrl` / `demoUrl` per project. Empty ones are hidden.
5. **Social preview:** in `index.html`, change `og:image` to the full URL of `og.png` on your domain.

## Where things live

```
src/
  content/     text, skills, projects, journey, contact config
  sections/    one file per homepage section
  components/  layout (nav, footer) and shared UI
  three/       Digital Core: createCore.ts (scene), DigitalCore.tsx (React), CoreFallback.tsx (SVG)
  lib/         contact logic, animation setup
  hooks/       media queries
  styles/      tokens.css (design system), base.css, sections.css
tests/         unit tests
```

## Design system

- **Colours:** Midnight `#080B14`, Navy `#111B2E`, Violet `#6557FF`, Ice `#29B6F6`, Silver `#E9EDF5`.
- **Type:** Archivo variable, self-hosted. Wide and heavy for headlines, normal width for reading.
- **Idea:** imagined, then built. Outlines become solid; wireframe becomes chrome and glass.
- **Motion:** one entrance sequence, scroll-linked lines and headings, and responses to the pointer.

## Technical decisions

- **Plain Three.js, not React Three Fiber:** one scene doesn't justify another layer. React only
  creates and disposes it (`DigitalCore.tsx`).
- **Lazy loading:** Three.js is a separate file, requested only when WebGL works.
- **Scan-line effect:** each part is drawn twice (surface and wireframe). A shader discards pixels
  above or below one moving height, so the object appears to be constructed.
- **Heading animation changes colour only:** animating letter width on scroll changed line wrapping,
  moved the page and made menu links land in the wrong place.
- **Safe defaults:** CSS shows the finished state; GSAP only animates towards it, so content never
  stays hidden if a script fails.
- **Content separate from components:** update the site without touching layout code.
