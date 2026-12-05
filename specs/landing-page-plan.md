# Landing Page Implementation Plan — Career Compass

| | |
|---|---|
| Status | **Draft — awaiting approval** (no code written yet) |
| Spec | [`specs/landing-page-spec.md`](landing-page-spec.md) |
| Branch | `ui-01-landing-page` (CLAUDE.md: one branch per ticket, PR to `main`) |
| Decisions referenced | D1–D12 in spec §10 |

---

## 0. Starting point (what exists today)

| Item | Status |
|---|---|
| `cv_module/` (Python CV package) | Exists; 54 tests pass. **Not touched by this work.** |
| `CLAUDE.md` | Exists (untracked in git). Prescribes the frontend stack, folder layout, design system, routes. |
| `frontend/` | **Does not exist.** No `package.json`, no React, no Tailwind, no components, no routes. |
| `design/landing.html` | **Added** (2026-12-06) from the HTML you provided. It is reference only and is not served by the app. |
| `docs/CONTRACT.md` | **Does not exist.** Routes are taken from CLAUDE.md's route table only. |
| Remote branches | `origin/main` and `origin/Ali-Hamza` both point to the same single commit. No frontend work anywhere. |
| Tooling on this machine | Node 22.19, npm 10.9, git 2.50. |

So the landing page also has to **create the frontend foundation** that every later UI ticket will build on (decision D10).

---

## 1. Implementation strategy

1. **Follow CLAUDE.md's stack exactly**: React + Vite + TypeScript + Tailwind CSS + shadcn/ui + lucide-react + React Router. Nothing outside it except one font package (justified in §6.1).
2. **Scaffold only what the landing page needs.** Create the `frontend/` skeleton with the documented layout, and leave `api/`, `lib/supabase.ts`, `hooks/useCvStream.ts`, `.env.example` and recharts to the tickets that need them.
3. **Design tokens first.** Put every colour, gradient, shadow, radius and breakpoint from spec §3 into the Tailwind theme once. Components then use only token classes, with no raw hex values. All later app pages reuse these tokens.
4. **Shared components first, then sections.** Navbar, footer, page shell, Button, BrandMark and Eyebrow are shared because login/signup and the app reuse them (CLAUDE.md "Public pages use the landing navbar").
5. **Content as data.** All landing copy goes in one typed module, and sections only render it.
6. **Small tasks, each verifiable.** After each task, `npm run build` and `npm run lint` must pass and the page must render.
7. **Pixel comparison against `design/landing.html`** at 1440, 900, 680 and 390px widths after the sections are done.

---

## 2. Component breakdown

```
App (router)
└── PublicLayout                    page shell: bg-page, white rounded container, skip link
    ├── PublicNavbar                brand, desktop links, actions, mobile menu
    │   ├── BrandMark               "C" gradient square + word mark
    │   └── Button (ghost/primary)
    ├── <Outlet/>
    │   ├── LandingPage  (/)
    │   │   ├── HeroSection
    │   │   │   ├── Eyebrow
    │   │   │   ├── Button ×2
    │   │   │   ├── HeroStats
    │   │   │   └── HeroArt         orbit, illustration, sparkles, FloatingCard ×2 (MiniBarChart)
    │   │   ├── FeaturesSection
    │   │   │   └── FeatureCard ×4
    │   │   ├── HowItWorksSection
    │   │   │   └── StepCard ×3
    │   │   └── CtaSection
    │   │       └── Button (white)
    │   └── NotFoundPage (*)        generic "not built yet / not found" fallback + back home
    └── PublicFooter
```

| Component | Shared or landing-only | Notes |
|---|---|---|
| `Button` | Shared (shadcn/ui) | Pill variants `primary` (gradient), `ghost`, `white`; sizes `default`, `sm`; `asChild` so it can render a router `<Link>` or `<a>`. |
| `BrandMark` | Shared | Used in navbar, footer, favicon artwork, later the app sidebar. Props: `size` (`md` 21px / `sm` 17px). |
| `Eyebrow` | Shared | Uppercase pill badge with dot. |
| `PublicNavbar` | Shared | Reused by future `/login` and `/signup` pages. |
| `PublicFooter` | Shared | Same. |
| `PublicLayout` | Shared | Route layout for public pages. |
| `FloatingCard`, `MiniBarChart` | Landing-only | Inside `HeroArt.tsx`. |
| `FeatureCard`, `StepCard` | Landing-only | Inside their section files. Move to `components/` only when a second page needs them. |
| `useScrollToHash` | Shared hook | Implements FR-2 (scroll to `#section` after navigation). |

---

## 3. Proposed folder and file structure

### 3.1 Whole project (CLAUDE.md stack) and where this work fits

The repo root is `AI-Interview/` (CLAUDE.md calls it `career-compass/`). Legend: **[exists]** already there, **[landing]** created by this landing-page work, *(later)* belongs to other tickets and is **not** created now.

```
AI-Interview/
├── CLAUDE.md                     [exists]  agent guide (untracked in git)
├── .gitignore                    [exists]  + frontend entries (§5)
├── design/
│   └── landing.html              [exists]  design source of truth (added 2026-12-06)
├── specs/
│   ├── landing-page-spec.md      [exists]  this spec
│   └── landing-page-plan.md      [exists]  this plan
├── docs/
│   ├── README(cv).md             [exists]
│   └── CONTRACT.md               (later)   endpoints, JSON shapes, DB tables
├── cv_module/                    [exists]  Python CV package, untouched
├── frontend/                     [landing] React + Vite + TS + Tailwind + shadcn/ui + lucide + React Router
│   └── src/
│       ├── components/           [landing] shared UI (Button, BrandMark, PublicNavbar, …)
│       ├── hooks/                [landing] useScrollToHash (later: useCvStream)
│       ├── lib/                  [landing] utils.ts, routes.ts (later: supabase.ts)
│       ├── pages/landing/        [landing] the landing page
│       ├── pages/<feature>/      (later)   dashboard, interview, resume, tests, roadmap, profile, auth
│       └── api/, api/mock/       (later)   API client + mocks (no API calls on the landing page)
├── backend/                      (later)   FastAPI: app/{core,routers,services,data}, scripts/, tests/
└── supabase/migrations/          (later)   numbered SQL files
```

Folders marked *(later)* are **not** pre-created as empty placeholders. Git does not track empty folders, and `npm create vite` needs an empty `frontend/` target. Each ticket creates its own folders.

### 3.2 Landing page files in detail

```
AI-Interview/
└── frontend/                              NEW
    ├── index.html                         title, meta description, favicon, lang="en"
    ├── package.json / package-lock.json
    ├── vite.config.ts                     react + tailwind plugins, "@" alias
    ├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
    ├── eslint.config.js                   from the Vite template
    ├── components.json                    shadcn/ui config
    ├── .gitignore                         from the Vite template (+ .env)
    ├── public/
    │   └── favicon.svg                    brand mark
    └── src/
        ├── main.tsx
        ├── App.tsx                        router: PublicLayout → "/" Landing, "*" NotFound
        ├── index.css                      Tailwind import, @theme tokens, Inter, base styles
        ├── lib/
        │   ├── utils.ts                   cn() (shadcn)
        │   └── routes.ts                  ROUTES (documented routes only) + PRIMARY_CTA_HREF
        ├── hooks/
        │   └── useScrollToHash.ts
        ├── components/
        │   ├── ui/button.tsx              shadcn Button with pill variants
        │   ├── BrandMark.tsx
        │   ├── Eyebrow.tsx
        │   ├── PublicNavbar.tsx
        │   ├── PublicFooter.tsx
        │   └── PublicLayout.tsx
        ├── assets/
        │   └── hero-illustration.svg      original illustration (D3)
        └── pages/
            ├── landing/
            │   ├── LandingPage.tsx
            │   ├── content.ts             nav links, stats, features, steps, CTA copy (typed)
            │   ├── HeroSection.tsx
            │   ├── HeroArt.tsx
            │   ├── FeaturesSection.tsx
            │   ├── HowItWorksSection.tsx
            │   └── CtaSection.tsx
            └── NotFoundPage.tsx
```

---

## 4. Files to create

All files in §3.2 marked NEW: the `frontend/` tree (about 25 source/config files). `design/landing.html` and the two spec files already exist.

## 5. Existing files that need modification

| File | Change | Why | Needs your OK |
|---|---|---|---|
| `.gitignore` (root) | Add `frontend/node_modules/`, `frontend/dist/`, `frontend/.env` | CLAUDE.md: never commit `.env`. The Vite template's own `.gitignore` covers node_modules/dist but not `.env`, so we either add it there or here. | Yes (it's an existing file) |
| `CLAUDE.md` | Optional one-line route fix if D9 moves the dashboard off `/`; optional note that Tailwind v4 tokens live in `@theme` (D12) | Keep the source of truth accurate | Yes, only if you approve D9/D12 |

**Not modified:** anything under `cv_module/`, `docs/`.

---

## 6. Reusable libraries and dependencies

### 6.1 Dependencies to install (all in `frontend/`)

| Package | Source of requirement | Justification |
|---|---|---|
| `react`, `react-dom`, `typescript`, `vite`, `@vitejs/plugin-react`, ESLint packages | CLAUDE.md stack, Vite `react-ts` template | Foundation. Template defaults, no extras. |
| `react-router` (v7) | CLAUDE.md stack | Routes `/` and `*`; `<Link>`; hash scrolling. |
| `tailwindcss`, `@tailwindcss/vite` | CLAUDE.md stack | Styling (only styling system). |
| `lucide-react` | CLAUDE.md stack | Menu/X, feature icons, arrows, Target. |
| `class-variance-authority`, `clsx`, `tailwind-merge`, `@radix-ui/react-slot` (or `radix-ui`), `tw-animate-css` | Added by `shadcn init` / Button (CLAUDE.md lists shadcn/ui) | Button variants plus `asChild` for link-buttons. Every later page reuses this Button, so it avoids two competing Button implementations. |
| `@fontsource-variable/inter` | **New, not in CLAUDE.md** | CLAUDE.md mandates Inter. Self-hosting it avoids a Google Fonts request (better privacy and performance) and works offline during the viva demo. Size is about 50 KB woff2 for Latin. Alternative: rely on system fallback fonts only. |

### 6.2 Deliberately not installed

recharts (the hero mini-chart is 5 static divs), framer-motion (CSS transitions are enough), Supabase JS (no auth on this page), Vitest/Testing Library (CLAUDE.md defines frontend checks as `npm run build` + `npm run lint`; can be added later in a separate ticket).

---

## 7. Styling and responsive strategy

**Tailwind version (D12):** recommended **Tailwind v4**, the current version and the one the shadcn CLI targets by default. Tokens go in `@theme` inside `src/index.css`, which generates both the CSS variables and the utility classes from one definition. That meets CLAUDE.md's intent ("tokens in the Tailwind theme and as CSS variables in `src/index.css`") without a `tailwind.config.js`. The alternative is Tailwind v3 with `tailwind.config.ts`, as CLAUDE.md literally says, but it needs older shadcn tooling.

**Tokens (`@theme`):**
- Colours: `purple`, `purple-dark`, `purple-light`, `purple-soft`, `ink`, `muted`, `muted-light`, `page`, `surface`, `line`, `orange`, plus feature colours `feature-pink-from/to`, `feature-purple-*`, `feature-blue-*`, `feature-orange-*`, and chart bar colours.
- Shadows: `shadow-float`, `shadow-card`, `shadow-shell`, `shadow-btn`, `shadow-btn-hover`.
- Radii: `rounded-shell` (26px), card radii via `rounded-2xl` / `rounded-[20px]` where the design differs.
- Font: `--font-sans: "Inter Variable", ui-sans-serif, system-ui, …`.
- **Breakpoints** matching the design file, mobile-first: `xs: 391px`, `tablet: 681px`, `desktop: 901px`. Tailwind's defaults (`sm`/`md`/`lg`) are kept for later app pages.

**Gradients:** defined once as utilities (`bg-gradient-primary`, `bg-gradient-cta`, `bg-gradient-brand`, `bg-feature-pink`, and so on) via `@utility` in `index.css`, so components never contain raw gradient strings.

**Responsive approach:** mobile-first classes. Hero `grid-cols-1` → `tablet:grid-cols-[1.02fr_.98fr]`. Features `grid-cols-1` → `xs:grid-cols-2` → `desktop:grid-cols-4`. Steps `grid-cols-1` → `tablet:grid-cols-3`. H1 uses `clamp()` through an arbitrary value. Hero art scaled with `scale-[.78]` / `xs:scale-[.88]` / `tablet:scale-[.92]` / `desktop:scale-100`.

**Motion:** `transition` ~200ms; `motion-reduce:transition-none motion-reduce:hover:translate-y-0`; `html { scroll-behavior: smooth }` only inside `@media (prefers-reduced-motion: no-preference)`.

---

## 8. Asset and illustration requirements

| Asset | Plan | Size budget |
|---|---|---|
| Hero illustration | **D3 option (b):** original flat SVG drawn for this project. A student/young professional holding a laptop, with compass needle and briefcase motifs, in brand colours (purple body, lavender highlights, orange accent), sized for the 390px orbit. Decorative, with a single `alt`. Options (a)/(c) remain available. | ≤ 60 KB |
| Favicon | SVG of the brand mark (gradient square + "C") | < 2 KB |
| Icons | lucide-react: `Menu`, `X`, `ArrowUpRight`, `ArrowRight`, `Target`, `FileText`, `ClipboardCheck`, `Video`, `Map` | tree-shaken |
| Sparkles ✦ ✧ | Unicode glyphs in a span with `aria-hidden` (allowed on the landing page per CLAUDE.md) | — |
| Font | Inter Variable (Latin subset) | ~50 KB |
| E-Online screenshot | Not needed for implementation. Store as `design/reference-e-online.png` only if you provide it (D2). | — |

No stock photos, external image URLs or third-party illustration packs.

---

## 9. Implementation sequence (tasks)

Each task ends with `npm run build` and `npm run lint` green (from T1 on).

### T0 — Repo preparation
- **Objective:** create the branch; the design source of truth is in the repo.
- **Files:** `design/landing.html` (**done** 2026-12-06; a verbatim copy, including the mailto, because it is reference only).
- **Dependencies:** approval of this plan.
- **Expected result:** branch `ui-01-landing-page` exists and carries `design/` and `specs/` (moved off `main`, nothing committed until you ask).
- **Testing:** open `design/landing.html` in a browser; `git status` shows only `design/`, `specs/`, `CLAUDE.md`.

### T1 — Scaffold the frontend
- **Objective:** create the Vite + React + TypeScript app in `frontend/`.
- **Files:** `frontend/` template files (`package.json`, `vite.config.ts`, `tsconfig*.json`, `eslint.config.js`, `index.html`, `src/main.tsx`, `src/App.tsx`); remove template demo assets/CSS.
- **Dependencies:** T0; D10.
- **Expected result:** `npm run dev` serves a blank page at `http://localhost:5173`.
- **Testing:** `npm run build`, `npm run lint` pass; dev server starts without warnings.

### T2 — Tailwind v4, design tokens, font, base styles
- **Objective:** a single token source for the whole app (spec §3, plan §7).
- **Files:** `vite.config.ts`, `src/index.css`, `package.json`.
- **Dependencies:** T1; D12.
- **Expected result:** classes like `bg-page`, `text-ink`, `shadow-float`, `bg-gradient-primary`, `tablet:` work. Inter renders.
- **Testing:** temporary swatch markup in `App.tsx` shows the correct colours (removed before commit); DevTools confirms the Inter font is loaded; build/lint pass.

### T3 — shadcn/ui init + pill Button
- **Objective:** shared Button with `primary`, `ghost` and `white` variants and `default`/`sm` sizes, which can render as a link.
- **Files:** `components.json`, `src/lib/utils.ts`, `src/components/ui/button.tsx`, `tsconfig*.json` and `vite.config.ts` (`@` alias).
- **Dependencies:** T2.
- **Expected result:** `<Button asChild variant="primary"><Link to="/">…</Link></Button>` renders a gradient pill that lifts on hover and shows a focus ring.
- **Testing:** visual check of all variants on hover, focus-visible and reduced motion; build/lint pass.

### T4 — Routing, route constants, fallback page
- **Objective:** `/` → LandingPage, `*` → NotFoundPage, both inside PublicLayout; `PRIMARY_CTA_HREF` constant.
- **Files:** `src/App.tsx`, `src/main.tsx`, `src/lib/routes.ts`, `src/pages/NotFoundPage.tsx`, `src/pages/landing/LandingPage.tsx` (stub).
- **Dependencies:** T3; D4, D9.
- **Expected result:** `/` shows the stub; `/login` and `/anything` show "This page isn't available yet" with a "Back to home" button.
- **Testing:** visit `/`, `/login` and `/xyz`; browser back/forward works; build/lint pass.

### T5 — Shared brand components
- **Objective:** `BrandMark` (md/sm) and `Eyebrow`.
- **Files:** `src/components/BrandMark.tsx`, `src/components/Eyebrow.tsx`, `public/favicon.svg`, `index.html`.
- **Dependencies:** T2.
- **Expected result:** pixel-match with the design's brand mark and eyebrow; favicon shows in the tab.
- **Testing:** side-by-side with `design/landing.html` at 1440px.

### T6 — PublicNavbar + mobile menu + hash scrolling
- **Objective:** spec §4.1 and FR-1 to FR-3.
- **Files:** `src/components/PublicNavbar.tsx`, `src/hooks/useScrollToHash.ts`, `src/pages/landing/content.ts` (nav links).
- **Dependencies:** T3, T4, T5.
- **Expected result:** desktop row layout; ≤680px shows a hamburger that opens a dropdown panel; links go to `/#…`.
- **Testing:**
  - Keyboard: Tab order, Enter/Space toggles, Escape closes and returns focus to the toggle.
  - `aria-expanded` toggles; the panel closes on link click and on resize above 680px.
  - Loading `/#features` directly scrolls to the section.

### T7 — PublicFooter + PublicLayout (page shell, skip link)
- **Objective:** spec §4.6 and the page shell.
- **Files:** `src/components/PublicFooter.tsx`, `src/components/PublicLayout.tsx`.
- **Dependencies:** T5, T6; D8.
- **Expected result:** white rounded shell (26px, 19px on mobile) on `bg-page`; footer with `id="about"`, year computed at runtime, links, project line.
- **Testing:** the skip link appears on the first Tab and jumps to `<main>`; the footer stacks at ≤680px.

### T8 — Landing content module
- **Objective:** all copy from spec §4 as typed data (`NavLink[]`, `HeroStat[]`, `Feature[]`, `Step[]`, CTA copy).
- **Files:** `src/pages/landing/content.ts`.
- **Dependencies:** T4.
- **Expected result:** no copy string appears in any section component.
- **Testing:** `tsc` type check (via build); text diff of rendered copy against the design file.

### T9 — Hero content (left column)
- **Objective:** eyebrow, H1 with orange accent, copy, two buttons, stats.
- **Files:** `src/pages/landing/HeroSection.tsx`.
- **Dependencies:** T3, T5, T8.
- **Expected result:** matches the design at all breakpoints; centred on mobile.
- **Testing:** compare at 1440/900/680/390; there is exactly one `<h1>` on the page.

### T10 — Hero art (right column)
- **Objective:** orbit rings, illustration, sparkles, two floating cards and the mini bar chart; optional float animation (D7).
- **Files:** `src/pages/landing/HeroArt.tsx`, `src/assets/hero-illustration.svg`.
- **Dependencies:** T9; D3, D7.
- **Expected result:** composition matches the design; cards don't overlap the text column or overflow the shell; no layout shift.
- **Testing:**
  - Resize from 320 to 1920px with no horizontal scroll.
  - Reduced-motion emulation stops the animation.
  - SVG is ≤60 KB; Lighthouse CLS < 0.1.

### T11 — Features section
- **Objective:** heading row plus 4 gradient `FeatureCard`s (spec §4.3).
- **Files:** `src/pages/landing/FeaturesSection.tsx`.
- **Dependencies:** T8; D5, **D11 (contrast)**.
- **Expected result:** 4 → 2 → 1 columns; hover lift; ring decoration; text ≥12px.
- **Testing:** contrast check of description text on each card with the DevTools contrast picker; layout at each breakpoint.

### T12 — How It Works section
- **Objective:** centred heading and 3 step cards as an `<ol>`.
- **Files:** `src/pages/landing/HowItWorksSection.tsx`.
- **Dependencies:** T8.
- **Expected result:** 3 columns → 1 column at ≤680px.
- **Testing:** layout check; a screen reader announces "list, 3 items".

### T13 — CTA section
- **Objective:** gradient banner with a white pill button to `PRIMARY_CTA_HREF` (no mailto).
- **Files:** `src/pages/landing/CtaSection.tsx`.
- **Dependencies:** T3, T4, T8.
- **Expected result:** side-by-side on desktop, stacked and centred on mobile.
- **Testing:** click → the destination per D4; keyboard focus is visible on the purple background.

### T14 — Page assembly + meta
- **Objective:** compose the sections in `LandingPage`; set `<title>`, meta description, `lang` and favicon.
- **Files:** `src/pages/landing/LandingPage.tsx`, `index.html`.
- **Dependencies:** T6–T13.
- **Expected result:** the full page renders in design order.
- **Testing:** full visual comparison with `design/landing.html`.

### T15 — QA and validation (checklist in §10)
- **Objective:** verify every acceptance criterion in spec §9.
- **Files:** fixes only, in the files above.
- **Dependencies:** T14.
- **Expected result:** all checklist items ticked or explicitly reported.
- **Testing:** see §10.

### T16 — Wrap-up
- **Objective:** mark tasks done in this plan; root `.gitignore` update (if approved); optional CLAUDE.md lines (if approved).
- **Files:** `specs/landing-page-plan.md`, `.gitignore`, maybe `CLAUDE.md`.
- **Dependencies:** T15.
- **Expected result:** a summary of implemented features, changed files, tests run and remaining work. **No commit or push unless you ask.**

Dependency graph: `T0 → T1 → T2 → T3 → T4 → {T5 → T6 → T7}`, `T8` after T4, `T9 → T10`, `{T11, T12, T13}` after T8, then `T14 → T15 → T16`.

---

## 10. Testing and validation checklist

**Build and code**
- [ ] `npm run build` passes with no TypeScript errors.
- [ ] `npm run lint` passes with zero warnings/errors.
- [ ] No console errors or warnings in dev and production preview (`npm run preview`).
- [ ] `cv_module`: `uv run pytest -m "not integration"` still passes (sanity check; nothing changed there).

**Visual / responsive** (Chrome DevTools device mode, compared against `design/landing.html`)
- [ ] 1920, 1440, 1024 (desktop)
- [ ] 900, 768 (tablet)
- [ ] 680, 414, 390, 360, 320 (mobile)
- [ ] No horizontal scroll at any width; floating cards stay inside the shell.

**Functional**
- [ ] Every nav link, footer link, Explore and Explore Platform button scrolls to the right section.
- [ ] Direct load of `/#features`, `/#how-it-works` and `/#about` scrolls correctly.
- [ ] All three primary CTAs go to `PRIMARY_CTA_HREF`; `/login` (or the chosen destination) shows the fallback page with a working "Back to home".
- [ ] Mobile menu: open/close by click and keyboard; Escape; closes on link click and on resize.
- [ ] Hover and focus-visible states on buttons, links and feature cards.

**Accessibility**
- [ ] Lighthouse Accessibility ≥ 95; no axe violations (Lighthouse audit).
- [ ] Keyboard-only walkthrough: skip link, logical tab order, visible focus everywhere.
- [ ] Contrast ≥ 4.5:1 for body text, including feature cards (D11).
- [ ] `prefers-reduced-motion` emulation disables lifts, float animation and smooth scroll.
- [ ] One `<h1>`; heading order h1 → h2 → h3; landmarks present; decorative art hidden from screen readers.

**Performance / SEO** (Lighthouse, mobile, on `npm run preview`)
- [ ] Performance ≥ 90, Best Practices ≥ 95, SEO ≥ 90; CLS < 0.1.
- [ ] Title, meta description, favicon, `lang="en"` present.

**Cross-browser**
- [ ] Chrome, Edge, Firefox on Windows (available locally).
- [ ] Safari macOS/iOS and Chrome Android: **cannot be tested on this machine.** Needs a teammate's device or BrowserStack, or is reported as not verified.

---

## 11. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Scaffolding `frontend/` sets conventions for every teammate's UI ticket | Merge conflicts if someone else is also scaffolding | Confirm D10 with the team before T1; keep the scaffold minimal. |
| Feature-card gradients fail WCAG contrast with white text (see spec D11) | Accessibility target missed | Decide D11 before T11. |
| CLAUDE.md says `tailwind.config`; Tailwind v4 has no config file by default | Docs and code drift | D12: approve v4 + `@theme` and a one-line CLAUDE.md note, or choose v3. |
| `/` is claimed by both the landing page and the dashboard (CLAUDE.md) | Route clash in a later ticket | D9. |
| `docs/CONTRACT.md` missing | Can't verify routes against the "single source of truth" | Use only CLAUDE.md routes; no API calls on this page. |
| `CLAUDE.md` is untracked in git | Teammates' agents won't see it | Commit it (your call; not part of this ticket). |
| Safari/iOS untested locally | Rendering differences (e.g. `backdrop`, `clamp`, gradients) | Use only widely supported CSS; ask a teammate to check on a Mac/iPhone. |
| Hero illustration quality is subjective | Rework | Review the SVG at T10 before finishing the remaining sections. |
