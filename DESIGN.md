# DESIGN.md — Mahbubur Rahman, Software Engineer

**Direction:** a personal software engineer portfolio. Pure white page, near-black type,
soft gray panels holding white cards, big bold headings and pill buttons. The UI has **no
accent color**: project screenshots and tech logos bring the color. It should read as one
person's work (first person, real projects), not a product site.

All values live as tokens in `src/styles/global.css` (Tailwind v4 `@theme`). Tailwind's
default palette, type scale and shadows are switched off, so pages can only use these names.

---

## 1. Color

| Token | Value | Role |
|---|---|---|
| `canvas` | `#FFFFFF` | Page background |
| `card` | `#FFFFFF` | Card fill (`.card`) |
| `surface` | `#F5F5F5` | Section panels, secondary buttons, image wells, tags |
| `line-strong` | `#D4D4D4` | Timeline dot rings |
| `surface-hover` | `#EBEBEB` | Hover on secondary buttons and tags |
| `line` | `#EBEBEB` | Borders and dividers |
| `ink` | `#141414` | All headings and body text; primary button fill |
| `ink-hover` | `#2E2E2E` | Primary button hover |
| `muted` | `#707070` | Lead paragraphs, metadata, captions, logo row (4.95:1 on white, 4.54:1 on `surface`) |
| `on-ink` | `#FFFFFF` | Text on primary buttons |
| `live` | `#16A34A` | The "Available for work" status dot only. Never text or fills |

Rules:
- No accent color, no gradients. State changes use the gray steps above.
- Tech logos are always monochrome (`muted`, or `ink` on hover). Never in brand colors.
- `muted` is the lightest gray allowed for text.

### Dark mode

Set by `<html data-theme="dark">`, chosen before first paint in `Base.astro`: the visitor's saved
choice (`localStorage.theme`), otherwise the system setting. The sun/moon pill in the navbar
(`ThemeToggle.astro`) switches it. Same token names, new values, so components need no `dark:` classes:

| Token | Dark value |
|---|---|
| `canvas` | `#0A0A0A` |
| `card` | `#121212` (a step above the page so cards read without relying on shadow) |
| `surface` / `surface-hover` | `#1C1C1C` / `#262626` |
| `line` / `line-strong` | `#262626` / `#3A3A3A` |
| `ink` / `ink-hover` | `#EDEDED` / `#D4D4D4` |
| `muted` | `#A1A1A1` |
| `on-ink` | `#0A0A0A` |

- Shadows add a faint white hairline, since black shadows don't show on a black page.
- Near-black brand logos (Express, Prisma, GitHub…) render in `ink`. Resting logos are flat light gray, not grayscale.
- The hero code card switches to its dark glass and Xcode dark colors; the background canvas draws in the dark `ink`.

## 2. Typography

**Geist** (variable, self-hosted via `@fontsource-variable/geist`) for everything.
**Geist Mono** only inside code snippets.

| Token | Size / line-height | Weight | Tracking | Use |
|---|---|---|---|---|
| `text-h1` | 60 / 1.05 (40 on mobile) | 650 | −0.6px | Hero headline, once |
| `text-h2` | 44 / 1.1 (32 on mobile) | 650 | −0.4px | Section headings |
| `text-title` | 28 / 1.25 | 650 | −0.3px | Featured project card title, `lg`+ only (`text-h3` below) |
| `text-h3` | 20 / 1.3 | 600 | −0.2px | Card titles |
| `text-lead` | 20 / 1.5 | 400 | 0 | Subtitles under headings, `muted` |
| `text-base` | 16 / 1.6 | 400 | 0 | Body |
| `text-sm` | 14 / 1.45 | 400–500 | 0 | Card descriptions, nav, buttons, tags |
| `text-xs` | 12 / 1.35 | 500 | 0 | Dates, labels |

- Headings are centered for section intros. Body inside cards is left-aligned.
- Body measure is at most 640px.

## 3. Spacing & layout

- 4px base (Tailwind default spacing).
- **Max width:** `max-w-content` = 1200px, with gutters of 20px (mobile) / 32px (`md`+).
- **Section rhythm:** `section` = 120px between sections (80px on mobile).
- Heading block to panel: 48px. Panel padding: 12px (mobile) → 24px. Card gap: 12–16px.

## 4. Shape & depth

| Token | Value | Use |
|---|---|---|
| `rounded-full` | 9999px | All buttons, tags, icon buttons, avatar |
| `rounded-panel` | 32px | Large gray section panels |
| `rounded-card` | 20px | White cards inside panels |
| `rounded-well` | 14px | Screenshot / image well inside a card (card radius − 6px inset) |
| `rounded-tile` | 12px | Small icon tiles |
| `shadow-card` | `0 1px 2px rgb(0 0 0 / .04), 0 4px 16px -4px rgb(0 0 0 / .06)` | Cards at rest |
| `shadow-nav` | `0 8px 30px rgb(0 0 0 / .06)` | Floating navbar (scrolled) and its mobile dropdown |
| `shadow-card-hover` | `0 2px 4px rgb(0 0 0 / .04), 0 12px 32px -8px rgb(0 0 0 / .10)` | Cards on hover |

No borders on cards inside panels (the shadow separates them). The navbar and footer use `line`.

## 5. Components

**Buttons** are pills, 44px tall (40px in the nav), `px-5`, `text-sm` 500.
- *Primary:* `bg-ink text-on-ink`, hover `bg-ink-hover`.
- *Secondary:* `bg-surface text-ink` with a trailing `→` that nudges 2px on hover; hover `bg-surface-hover`.
- *Icon button:* 40px circle, `text-ink`, hover `bg-surface`.
- *Focus:* 2px `ink` outline, 2px offset. *Disabled:* 40% opacity.

**Navbar:** a floating pill, `fixed` 16px from the top, centered, max 1176px wide (the content width
minus 24px) with 12px side margins on phones and 20px from `md`, 56px tall, `rounded-full`, padding 24px left and 8px right. Three-part grid: name (15px
semibold `ink`) on the left; Work / About / Experience / Contact centered (15px 500 `ink`, 32px apart,
`muted` on hover; the section in view gets a `surface` pill behind it); a black "Résumé" pill on the
right (15px 500, 10px 18px padding, `ink-hover` on hover). Fully transparent at the top of the page.
After 20px of scroll it fades in (200ms) to glass: `canvas` at 70% with a 12px backdrop blur, a 1px
`line` border at 60%, and `shadow-nav`. Under 768px the center links and button move into a rounded
white dropdown opened by a menu icon. A 96px spacer keeps content clear of the bar.

**Panel:** `bg-surface rounded-panel p-3 md:p-6`. It holds every section's content.

**Card:** `bg-canvas rounded-card shadow-card p-2`. On hover it gets `shadow-card-hover` and lifts 2px.
Inside: an image well (`rounded-well bg-surface`, 16:10), then `px-3 pt-4 pb-3` text: a `text-h3`
title, a one-line `text-sm muted` description, and a 32px circular `surface` icon button on the
right (↗).

**Tag:** `rounded-full bg-surface px-3 py-1 text-sm text-ink`.

**Logo row:** centered, monochrome `muted` SVG logos 28px tall, 40–56px apart, with names in
`sr-only`. They darken to `ink` on hover.

**Footer:** `line` top border, `text-sm muted`.

**Status badge:** pill, `bg-surface`, `text-sm` 500, a 8px `live` dot with a soft pulse.

**Code card:** a macOS window. Frosted glass (72% white / `#1E1E20` in dark, `blur(24px) saturate(180%)`)
so the background shape blurs behind it, 14px radius, 0.5px hairline edge and a short, soft shadow. Title bar
with traffic lights (`#FF5F57`, `#FEBC2E`, `#28C840`, 12px) and a centered `mahbub.ts` title, 13px 600.
Geist Mono 14px with faint line numbers. Syntax colors follow Xcode Default: light — keywords `#AD3DA4` 600,
constants `#0F68A0`, properties `#3E8087`, strings `#D12F1B`, comments `#5D6C79`, plain `#262626`; dark —
keywords `#FF7AB2`, constants `#4EB0CC`, properties `#78C2B3`, strings `#FF8170`, comments `#7F8C98`,
plain `#DFDFE0`. These colors are scoped to the card (it's content, like a screenshot) and must not be used anywhere else.

**Stat card:** white card, number in `text-h2` 650, label `text-sm muted`.

**Timeline:** a 1px `line` rail with a 10px dot per entry (`ink` filled when current,
`canvas` with a `line-strong` ring otherwise) and a white card beside each dot.

**Project card:** white card that lifts 4px with `shadow-card-hover` on hover. Top: a 16:10 `surface`
well holding either the screenshot (fills the well, `object-cover`, zooms 2% on hover) or, until one
exists, the stack logos as
slightly rotated white tiles over a subtle `line-strong` dot grid. Logos are grayscale at 75% and turn
full color and straighten on hover (full color on case-study banners). Awards sit as a black pill in the
well's bottom-left. Body: `01 | type · year`, a 36px arrow circle (fills `ink` on hover), the title,
the one-line **result** with a small trend icon (real numbers only), outlined stack tags, then a
divider and Code (or Frontend / Backend) / Live site / Case study. The whole card links to `/work/<slug>`.

**Case-study page:** back link, title plus result, screenshot well, then four blocks in order
(Problem, My role, Approach, Result) as white cards in a gray panel, and a stack sidebar.

**Skill tiles:** pill tabs (All / Frontend / Backend / Tools / Languages; on phones one row that scrolls sideways, edge to edge, no visible scrollbar): the active one is `bg-ink
text-on-ink`, the others `bg-surface`. Below them, a `panel` holding a grid of small square white `card` tiles
with `rounded-tile` corners (4 per row on phones, 6 from `sm`, 8 from `md`, 10 from `lg`; rows are centered, so a partial last row sits in the middle). Each tile has a centered 24px (20px on mobile) Simple Icons logo in
brand color, shown grayscale at 60% opacity, with the name below at 12px (11px on mobile). On hover the logo goes to
full color and the tile lifts 3px with `shadow-card-hover`. Switching tabs fades tiles out and in
(200ms opacity and scale). Brand colors are allowed here because they come from the logos themselves.

## 6. Imagery & icons

- **UI icons:** Lucide, 1.75px stroke, 16–18px.
- **Tech logos:** Simple Icons (CC0) paths, monochrome. The LinkedIn glyph is inlined.
- **Portrait:** a round photo (`/avatar.png`). Until it exists, a monogram circle in `surface`.
- **Screenshots:** fill the card's image well (`object-cover object-top`). If a project has
  no screenshot yet, the well shows its stack logos centered in `muted` as a placeholder.

## 7. Motion

Fade-up on scroll: 16px translate and opacity over 600ms with `cubic-bezier(.2,.7,.2,1)`,
staggered 60ms in grids. Card hover: 200ms shadow and lift. Everything is disabled under
`prefers-reduced-motion`, and content is visible without JavaScript.

**Background animation** (`src/components/ScrollBackground.astro`, mounted in the layout on every page):
a fixed full-screen canvas behind all content (`z-index: -1`, no pointer events), drawn only in `ink`
at 4–22% opacity. It has a dot grid that drifts with scroll, streaks with scroll speed and parts around
the pointer; a wireframe icosahedron with a counter-rotating octahedron and a dashed orbital ring,
rotating slowly and gliding across the page as you scroll; and ruler ticks on the right edge (768px and up). Under `prefers-reduced-motion` it draws static
frames, redrawn on scroll, with no idle spin, streaks or pointer effect.

## Avoid

Accent colors, gradients, glassmorphism, emoji icons, skill progress bars, colored
per-technology badges, icons inside headlines, and borders plus shadows on the same card.

## Touch targets

Every link or button is at least 44px tall. Text links inside rows (project card links, the
phone number, "Back to top") use `min-h-11` with negative vertical margin where needed, so the
row's visual spacing doesn't change.

## 404 page

`src/pages/404.astro`: the navbar, then one centered `panel` with a `404` eyebrow, a `text-h1`
headline, a `lead` line, and primary "Go to the home page" + secondary "See my work" buttons.
