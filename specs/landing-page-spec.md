# Landing Page Specification — Career Compass

| | |
|---|---|
| Status | **Draft — awaiting approval** |
| Date | 2026-12-06 |
| Applies to | `frontend/` (public landing page at `/`) |
| Visual source of truth | [`design/landing.html`](../design/landing.html) (added to the repo 2026-12-06) |
| Governing docs | `CLAUDE.md` (design system, stack, routes). `docs/CONTRACT.md` is referenced by CLAUDE.md but **does not exist yet**. |

---

## 1. Project overview

**Purpose.** The landing page is the public front door of Career Compass, an AI career-preparation web app (BS IT Final Year Project, PUCIT) that helps students prepare for Software Engineering jobs in Pakistan. It explains what the platform does and moves visitors to start using it.

**Target audience.**
- University students (BS CS / IT / SE) preparing for their first job.
- Fresh graduates applying for junior software-engineering roles.
- Job seekers who want to practise interviews and close skill gaps.

**Primary goal.** Visitor clicks **Get Started** / **Start Your Journey**.
**Secondary goals.** Visitor understands the four core features and the three-step process (scrolls to *Features* / *How It Works*).

**Out of scope for this page.** Login/signup forms, any backend call, any data fetching, analytics/tracking, testimonials, pricing, blog, newsletter, chatbots (CLAUDE.md: "Don't add features that aren't in a ticket").

---

## 2. Design reference

Two references, with clear roles:

1. **E-Online landing page screenshot** — *mood reference only*. **Not present on disk or in the conversation** (see §10, D2). Its qualities, as described in the brief, were already translated into `design/landing.html`:
   - Clean white surface, purple / lavender palette, modern bold typography.
   - Two-column hero with a career-related illustration and floating analytics/progress cards.
   - Four colourful feature cards; rounded corners; soft shadows; minimal premium SaaS feel.
   - **No E-Online branding, copy, logo, imagery or layout specifics are reused.**
2. **`design/landing.html`** — *source of truth* (per CLAUDE.md). The React page must match it visually at desktop, tablet (≤900px) and mobile (≤680px, ≤390px) widths. Where this spec and the HTML disagree, this spec wins only for the items explicitly listed in §4 "Changes from the design file".

---

## 3. Brand identity

**Brand name:** Career Compass
**Brand mark:** rounded square (34px, radius 11px) with a white "C", gradient `145deg, #a994ff → #7458df`, shadow `0 7px 15px rgba(122,91,224,.25)`, followed by the word mark "Career Compass" (21px, weight 850, letter-spacing −0.8px).
**Tagline:** *Build Your Career. Shape Your Future.* (used in `<title>`/meta and as the basis of the H1; see §4.2).

### 3.1 Colour tokens

Brief palette (required) mapped to CLAUDE.md token names (to be used everywhere in code; no raw hex in components):

| Token | Hex | Brief name | Use on landing |
|---|---|---|---|
| `purple` | `#8B70EE` | Primary Purple | links, dots, progress, focus ring |
| `purple-dark` | `#6F55D9` | Dark Purple | nav hover, text on lavender, CTA button text |
| `purple-light` | `#EEE9FF` | Light Lavender | step numbers, chips |
| `surface` | `#FFFFFF` | White | page shell, cards |
| `ink` | `#17152B` | Main Text | headings, body |
| `muted` | `#77758A` | Secondary Text | descriptions (lighter variant `#9290A0` for stat labels) |
| `orange` | `#E58A48` | Accent Orange | accent words in H1 |
| `page` | `#FAF9FF` | — (CLAUDE.md) | body background around the shell |
| `line` | `#EEEAF7` | — (CLAUDE.md) | borders, dividers |
| `purple-soft` | `#F3EFFF` / `#F2EFFF` | — (CLAUDE.md) | eyebrow badge, ghost button |

**Gradients** (from CLAUDE.md / design file):
- Primary button: `linear-gradient(120deg, #a28bff, #795de4)`, shadow `0 9px 20px rgba(126,95,226,.25)` (hover `0 12px 25px rgba(126,95,226,.34)`).
- CTA banner: `linear-gradient(110deg, #8c72ed, #6e55d5)`.
- Feature cards (145deg): Resume pink `#f08db8 → #e65e9c`; Skill Assessments purple `#a58af4 → #8063e5`; Mock Interviews blue `#72d9e9 → #43b9d2`; Career Roadmap orange `#ffc47b → #f29a45`.

**Shadows:** floating cards `0 18px 45px rgba(76,57,145,.12)`; page shell `0 16px 60px rgba(36,24,84,.06)`. Purple-tinted only; no grey/black heavy shadows.

### 3.2 Typography

- Font: **Inter** (fallback `ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`).
- H1: `clamp(39px, 5vw, 59px)`, weight 850, line-height 1.08, letter-spacing −2.8px (mobile `clamp(38px, 11vw, 51px)`, −2px).
- Section H2: 23–28px, weight 800+, letter-spacing −0.7 to −0.8px.
- Body/descriptions: 12–14px, line-height 1.6–1.85, `muted`.
- Eyebrow badge: 11px, weight 800, uppercase, letter-spacing .55px, purple text on `purple-soft`, pill, 7px purple dot.

### 3.3 Shape language

Pill buttons (`rounded-full`, 12px × 23px, 13px, weight 700, lift −2px on hover); cards radius 15–20px; page shell radius 26px (19px on mobile); icon tiles 38px / radius 12px; step numbers 34px / radius 11px.

---

## 4. Landing page sections

Page structure (single route `/`):

```
<body bg=page>
  <div page-shell (white, max 1240px, rounded 26px, border, shadow)>
    <header>  1. Navigation bar
    <main>
      <section id="home">          2. Hero
      <section id="features">      3. Career features
      <section id="how-it-works">  4. How it works
      <section id="get-started">   5. Call to action
    </main>
    <footer id="about">            6. Footer
```

### 4.1 Navigation bar

| Element | Content | Behaviour |
|---|---|---|
| Brand | mark + "Career Compass" | link to `/#home` (scrolls to top) |
| Links | Home · Features · How It Works · About | `/#home`, `/#features`, `/#how-it-works`, `/#about`; smooth scroll; hover colour `purple-dark` |
| Ghost button | "Explore" | `/#features` |
| Primary button | "Get Started ↗" | primary CTA destination (§6.2, decision D4) |

- Height 82px desktop / 70px mobile; horizontal padding 6.5% (6% mobile). Not sticky (matches design).
- **Tablet (681–900px):** link gap shrinks to 17px; everything stays on one row.
- **Mobile (≤680px):** links hidden behind a menu button (lucide `Menu` / `X` icons); panel is a white rounded (15px) dropdown under the bar with border + floating shadow, links stacked; "Explore" hidden; "Get Started" stays visible at reduced size (10px × 16px, 11px text).
- The same navbar component is reused later on public pages (login/signup), so links use `/#section` form, not bare `#section`.

### 4.2 Hero section

Two columns (≈1.02fr / .98fr), min-height 490px, gap 35px.

**Left column (content):**
- Eyebrow: "Your AI-powered career companion".
- H1: "Build Your Career and **Shape Your Future.**" (accent words in `orange`). The brief's tagline ("Build Your Career. Shape Your Future.") is used for `<title>`/meta; see D6 if the H1 should use the tagline verbatim.
- Supporting copy (max 470px): "Get ready for your next opportunity with AI-powered resume analysis, skill assessments, personalized career guidance, and realistic mock interviews — all in one place."
- Buttons: **Start Your Journey →** (primary → primary CTA destination) · **Explore Platform** (ghost → `/#how-it-works`).
- Stats row (3 items, value + label): **AI** Smart Career Guidance · **24/7** Practice Anytime · **1:1** Personalized Growth. These are qualitative, not metrics; no invented numbers (e.g. no "10k students").

**Right column (art), decorative, `aria-hidden` except a single text alternative on the illustration:**
- Concentric lavender "orbit" disc (max 390px) behind the illustration.
- Hero illustration: career-related figure (see D3 for which asset).
- Sparkles ✦ ✧ in `#a58af4`.
- Floating card A (top-left): orange-tint icon tile (lucide `Target`) + "Career Ready" / "Your next step starts here".
- Floating card B (bottom-right, 190px): "Your Progress" / "Keep improving your skills" + 5 rounded bars in feature colours (`#f19ac2, #9b7beb, #b9dfe8, #f5b45e, #9b7beb`; heights 40/70/52/88/100%). Static, decorative — no recharts.
- Optional (D7): a gentle float animation on the cards, disabled under `prefers-reduced-motion`.

**Changes from the design file:** emoji 🎯 → lucide icon; illustration per D3. Everything else as in the design file.

### 4.3 Career features

- Heading row (flex, space-between): H2 "Everything You Need to Move Your Career Forward" (max 330px) + muted paragraph "Build confidence, identify your strengths, and prepare for real opportunities with practical AI-powered tools." (max 360px).
- 4 gradient cards (radius 20px, min-height 175px, white text, faint white ring decoration bottom-right, lift −5px on hover):

| # | Title | Description | Gradient | Icon (lucide, D5) | App route (CLAUDE.md) |
|---|---|---|---|---|---|
| 1 | Resume Analysis | Review your CV, identify gaps, and get actionable suggestions to improve it. | pink | `FileText` | `/resume` |
| 2 | Skill Assessments | Test your technical knowledge and aptitude for your selected career role. | purple | `ClipboardCheck` | `/tests` |
| 3 | AI Mock Interviews | Practice interview questions and receive feedback to improve your performance. | blue | `Video` | `/interview` |
| 4 | Career Roadmap | Understand your skill gaps and follow a personalized plan for improvement. | orange | `Map` | `/roadmap` |

- Cards are **informational, not links**, in this iteration (the app routes are auth-protected and not built). Revisit when routes exist.
- Grid: 4 columns desktop → 2 columns ≤900px → 1 column ≤390px.
- Card text: in the design file the description is 10px; raise to **≥12px** for legibility (accessibility deviation, approved in this spec).

### 4.4 How it works

- Background `#faf8ff`, centred heading "Your Career Journey, Made Clear", subtext "A simple process to help you understand where you are and what to do next."
- 3 white step cards (border `line`, radius 17px), each with a step number tile (01/02/03) in `purple-light`:
  1. **Create Your Profile** — Add your details manually or upload your CV to get started with your career profile.
  2. **Assess Your Skills** — Complete relevant technical, aptitude, and interview assessments to evaluate your readiness.
  3. **Follow Your Roadmap** — Use your results and skill-gap insights to focus on the areas that need improvement.
- 3 columns desktop/tablet → 1 column ≤680px. Rendered as an ordered list (`<ol>`) for semantics.

### 4.5 Call to action

- Purple gradient banner (radius 22px, padding 35px), heading "Your Future Career Starts with One Step.", text "Discover your strengths, improve your skills, and prepare with confidence."
- White pill button "Get Started →" with `#6e55d5` text → primary CTA destination (§6.2).
- **Change from design file:** the design's `mailto:hello@careercompass.com` is removed (invented address; not a real destination).
- Mobile: stacked and centred, button below text.

### 4.6 Footer

- Top border `line`; brand (17px) · "© {current year} Career Compass. All rights reserved." · links Features, How It Works.
- Carries `id="about"` so the nav's "About" link has a target (as in the design file). See D8: the design has no About content, so the footer gains one short line describing the project (e.g. "A Final Year Project, BS IT, PUCIT – University of the Punjab").
- Mobile: stacked, centred.

---

## 5. Responsive requirements

Breakpoints follow the design file and CLAUDE.md, mobile-first:

| Name | Width | Key changes |
|---|---|---|
| Small phone | ≤390px | feature cards 1 column; hero art scaled to .78 |
| Mobile | 391–680px | shell full-width minus 20px, radius 19px; hamburger nav; hero single column, centred text; how-it-works 1 column; CTA and footer stacked |
| Tablet | 681–900px | nav link gap 17px; hero art scaled .92; feature cards 2 columns |
| Desktop | ≥901px | full layout; shell max 1240px |

Requirements:
- No horizontal scrolling at any width from 320px up to 1920px.
- Floating hero cards never overlap the H1/text column and stay inside the shell.
- Touch targets ≥ 44×44px on mobile (menu button, nav links, buttons).
- Typography scales with `clamp()` for H1; minimum body text 12px.

---

## 6. Functional requirements

### 6.1 Navigation
- **FR-1** All nav, footer and "Explore"/"Explore Platform" links scroll smoothly to their section on `/`.
- **FR-2** Opening `/#features` (or any section hash) directly, or navigating to it from another route, scrolls to that section after render. (React Router does not do this by default; needs a small hook.)
- **FR-3** Mobile menu: the button toggles the panel and updates `aria-expanded`; the panel closes on link click, on `Escape`, and when the viewport grows past 680px. Focus returns to the toggle on `Escape`.

### 6.2 CTAs
- **FR-4** "Get Started" (nav), "Start Your Journey" (hero) and "Get Started" (CTA banner) all go to **one** configurable destination: a single constant (`PRIMARY_CTA_HREF`), so changing it later is a one-line edit.
- **FR-5** Destination (decision D4): recommended `/login`. CLAUDE.md documents `/login` as the auth route, so this is not an invented route. Until the auth ticket builds it, `/login` renders the app's generic **"Coming soon / Page not found"** fallback with a link back home. No login form, no fake auth.
- **FR-6** No CTA uses `mailto:` or an external URL.

### 6.3 Interactions
- **FR-7** Hover/focus states: buttons lift −2px and deepen shadow; nav links change to `purple-dark`; feature cards lift −5px. All transitions ≈200ms. Same visual feedback on `:focus-visible` as on `:hover`.
- **FR-8** Respect `prefers-reduced-motion`: disable lifts/float animations and use instant scroll.

### 6.4 Not included
No authentication, API calls, Supabase calls, forms, analytics, cookies, or service worker.

---

## 7. Non-functional requirements

| Area | Requirement |
|---|---|
| **Maintainability** | Content (features, steps, stats, nav links) lives in typed data arrays in one module and is rendered with `.map()`; no copy duplicated across components. Colours only via Tailwind tokens. |
| **Reusability** | Navbar, Button, BrandMark, Eyebrow, SectionHeading built as shared components in `src/components/` because public pages and the app reuse them (CLAUDE.md). |
| **Clean code** | TypeScript strict; function components + hooks; Tailwind only (no extra CSS framework, no CSS modules); `npm run lint` and `npm run build` pass with zero errors. |
| **Accessibility** | WCAG 2.1 AA target. One `<h1>`; landmarks (`header`, `nav`, `main`, `footer`); skip-to-content link; visible focus ring (`ring-purple/30`); colour contrast ≥4.5:1 for body text (**known failure in the design**: white text on the feature-card gradients measures only ≈1.8–2.3:1 on blue, ≈2.2:1 on orange, ≈3.3:1 on pink, ≈4.3:1 on purple, even at the darker gradient end; see D11); decorative art `aria-hidden`; menu button has `aria-label`, `aria-expanded`, `aria-controls`. |
| **Performance** | Lighthouse (mobile) Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 90. Hero illustration ≤ 60 KB (SVG preferred) or responsive WebP with explicit width/height (no layout shift, CLS < 0.1). Inter self-hosted with `font-display: swap`. No runtime JS other than React/Router and the menu toggle. |
| **SEO / meta** | `<title>Career Compass | Build Your Career. Shape Your Future.</title>`, meta description (from design file), `lang="en"`, favicon = brand mark. |
| **Consistency** | Matches `design/landing.html` at 1440, 900, 680 and 390px widths. |
| **Browsers** | Latest 2 versions of Chrome, Edge, Firefox, Safari (macOS + iOS), Chrome Android. No IE. |

---

## 8. Content inventory (all copy, from `design/landing.html`)

Kept verbatim unless noted in §4. No new marketing claims, numbers, testimonials or partner logos.

---

## 9. Acceptance criteria

1. `/` renders all six sections in order and matches the design file at desktop, tablet and mobile widths.
2. Every link and button has a working destination per §6; no `href="#"`, no `mailto:`.
3. Mobile menu works by mouse, touch and keyboard.
4. `npm run build` and `npm run lint` pass; no console errors or warnings in the browser.
5. Lighthouse thresholds in §7 are met on a production build.
6. No horizontal scroll from 320 to 1920px.
7. `cv_module` tests still pass (no changes to it).

---

## 10. Open decisions (need your input)

| ID | Decision | Recommendation |
|---|---|---|
| ~~D1~~ | ~~Design file not in repo.~~ **Resolved:** the HTML you provided is now saved at `design/landing.html`. | — |
| **D2** | The E-Online screenshot was not provided (not attached, not found on disk). | Not blocking: the design file already captures it. Attach it if you want it checked or stored in `design/`. |
| **D3** | Hero illustration. Options: (a) port the CSS-drawn figure from the design file; (b) a new original flat **SVG illustration** (student with laptop and compass, in brand colours), created in-repo; (c) the Stitch export's headshot photo (needs background removal, AI-generated person). | **(b)**: it looks the most professional, is lightweight, and has no licence or likeness concerns. |
| **D4** | Primary CTA destination. No routes exist yet. | `/login` (documented in CLAUDE.md), showing the generic fallback page until auth is built. Alternative: `/#get-started` (stay on page). |
| **D5** | Icons: design uses Unicode symbols/emoji; CLAUDE.md allows them on the landing page but prefers lucide-react in the app. | Use lucide-react (already in the documented stack; more consistent and accessible). |
| **D6** | H1 wording: design says "Build Your Career and Shape Your Future."; brief tagline is "Build Your Career. Shape Your Future." | Keep the design H1; use the tagline for `<title>`. |
| **D7** | Subtle floating animation on hero cards (not in design file). | Add (2–3px, 6s loop), disabled for reduced motion. |
| **D8** | "About" has no section in the design; it points to the footer. | Keep the footer target and add a one-line project description there. |
| **D9** | Route conflict: CLAUDE.md maps the Dashboard to `/`, but the landing page also needs `/`. | Landing at `/`; the dashboard ticket decides (e.g. `/dashboard`). CLAUDE.md needs a one-line update — your call. |
| **D10** | Frontend scaffolding (see plan, Phase 0): `frontend/` does not exist. | Scaffold it as part of this work, unless a teammate already owns a "frontend setup" ticket. |
| **D11** | Feature-card contrast: the mandated feature gradients (CLAUDE.md) fail WCAG AA with white text (§7). Options: (a) deepen the card gradient stops on the landing page only (same hues, darker), checked to ≥4.5:1; (b) add a subtle dark scrim behind the card text; (c) accept it as a documented exception and keep the design colours exactly. | **(a)**: it keeps the colour identity and meets AA. The original light values stay for charts and icon tiles. |
| **D12** | Tailwind version: CLAUDE.md says "put tokens in `tailwind.config`" (a v3 convention). Tailwind v4 (current, and the shadcn default) uses `@theme` in `src/index.css` instead. | **v4** with tokens in `@theme`, plus a one-line CLAUDE.md note. |
