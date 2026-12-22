# DESIGN.md — Mahbubur Rahman, Software Engineer

**Direction:** a personal software engineer portfolio. Pure white page, near-black type,
translucent white cards over a faint animated background, big bold headings and pill buttons.
The UI has **no accent color**: project images and tech logos (on hover) bring the color. It
should read as one person's work (first person, real projects), not a product site.

All values live as tokens in `src/styles/global.css` (Tailwind v4 `@theme`). Tailwind's
default palette, type scale and shadows are switched off, so pages can only use these names.

---

## 1. Color

| Token | Value | Role |
|---|---|---|
| `canvas` | `#FFFFFF` | Page background |
| `card` | `#FFFFFF` | Card fill (`.card`) |
| `surface` | `#F5F5F5` | Panels, secondary buttons, image wells, tags, icon circles |
| `surface-hover` | `#EBEBEB` | Hover on secondary buttons, tags and panels |
| `line` | `#EBEBEB` | Borders and dividers |
| `line-strong` | `#D4D4D4` | Placeholder dot grid, small separators |
| `ink` | `#141414` | All headings and body text; primary button fill |
| `ink-hover` | `#2E2E2E` | Primary button hover |
| `muted` | `#707070` | Leads, eyebrows, metadata, captions (4.95:1 on white, 4.54:1 on `surface`) |
| `on-ink` | `#FFFFFF` | Text on primary buttons and the inverted Result card |
| `live` | `#16A34A` | The "Available for work" status dot only. Never text or fills |

**Glass fills** (`global.css` components):
- `.card-glass`: `card` at 88% (`color-mix`), so the background animation shows only faintly through cards and
  doesn't cross the text.
- `.panel-glass`: `surface` at 88%. In dark mode the Contact panel uses `#161616` at 88%.

Rules:
- No accent color and no decorative gradients. State changes use the gray steps above. (The only
  gradient is a functional fade mask on the skill tabs when they scroll sideways on phones.)
- Tech logos rest as flat monochrome silhouettes and show their **brand color only on hover**
  (and always on case-study banners). Brand colors come from the logos themselves, never from the UI.
  The one exception is the Spotify logo in the hero's "Now playing" row, which is always green, so
  it reads as Spotify at a glance.
- `muted` is the lightest gray allowed for text.

### Dark mode

Set by `<html data-theme="dark">`, chosen before first paint in `Base.astro`: the visitor's saved
choice (`localStorage.theme`), otherwise the system setting (and it follows system changes until the
visitor picks one). The theme toggle in the navbar switches it and updates `<meta name="theme-color">`.
Same token names, new values, so components rarely need `dark:` classes:

| Token | Dark value |
|---|---|
| `canvas` | `#0A0A0A` |
| `card` | `#121212` (a step above the page so cards read without relying on shadow) |
| `surface` / `surface-hover` | `#1C1C1C` / `#262626` |
| `line` / `line-strong` | `#262626` / `#3A3A3A` |
| `ink` / `ink-hover` | `#EDEDED` / `#D4D4D4` |
| `muted` | `#A1A1A1` |
| `on-ink` | `#0A0A0A` |
| `live` | `#22C55E` |

- Shadows add a faint white hairline (`0 0 0 1px rgb(255 255 255 / .04–.10)`), since black shadows don't show on a black page.
- Near-black brand logos (Express, Prisma, GitHub…) are flagged `data-dark-brand` by `Glyph.astro`
  and render in `ink`. Resting logos are inverted to flat light gray.
- The background canvas draws in the dark `ink`.

## 2. Typography

**Hanken Grotesk** (variable, self-hosted via `@fontsource-variable/hanken-grotesk`) for everything.
`h1` and `h2` use `font-heading` (650) and `text-wrap: balance`; paragraphs use `text-wrap: pretty`.

| Token | Size / line-height | Weight | Tracking | Use |
|---|---|---|---|---|
| `text-display` | `min(10.5vw, 72px)` / 1 (`clamp(56px, 5.4vw, 68px)` at `lg`) | 650 | −1.5px | Hero headline only |
| `text-h1` | 40→60 fluid / 1.05 | 650 | −0.6px | Case-study title, 404 headline |
| `text-h2` | 32→44 fluid / 1.1 | 650 | −0.4px | Section headings, stat numbers, next-project title |
| `text-h3` | 20 / 1.3 | 600 | −0.2px | Card titles, case-study block headings |
| `text-lead` | 20 / 1.5 | 400 | 0 | 404 subtitle, `muted` |
| `text-base` | 16 / 1.6 | 400 | 0 | Body and section intros |
| `text-sm` | 14 / 1.45 | 400–500 | 0 | Card descriptions, buttons, tags, eyebrows |
| `text-xs` | 12 / 1.35 | 500 | 0 | Dates, labels, stack tags |

- One-off sizes in use: hero role line 18px (24px from `sm`), case-study result line 18px,
  navbar 15px links and 17px name, skill tile names 11px (12px from `sm`).
- **Eyebrow** (`.eyebrow`): `text-sm` 500 `muted`, above every section heading.
- Section intros (eyebrow, heading, one `muted` line) are left-aligned; the Contact panel, the stack row
  label and the 404 page are centered. Body inside cards is left-aligned.
- Body measure (`max-w-measure`) is at most 640px.

## 3. Spacing & layout

- 4px base (Tailwind default spacing).
- **Max width:** `max-w-content` = 1200px, with gutters of 20px (mobile) / 32px (`md`+) (`.container-page`).
- **Section rhythm:** `.section` = 120px top padding (80px on mobile).
- Heading block to content: 48px (40px on Skills). Panel padding: 12px (mobile) → 24px. Card gap: 12px → 16px (`md`).

**Home page order:** Hero → stack row → Work → Experience → Skills → About → Contact → Footer.

## 4. Shape & depth

| Token | Value | Use |
|---|---|---|
| `rounded-full` | 9999px | All buttons, tags, icon buttons, avatar, navbar |
| `rounded-panel` | 32px | Large panels (Contact, 404, next-project link) |
| `rounded-card` | 20px | Cards, mobile menu |
| `rounded-well` | 14px | Image well and architecture tiles inside a card |
| `rounded-tile` | 12px | Skill tiles and placeholder logo tiles |
| `shadow-card` | `0 1px 2px rgb(0 0 0 / .04), 0 4px 16px -4px rgb(0 0 0 / .06)` | Cards at rest |
| `shadow-nav` | `0 8px 30px rgb(0 0 0 / .06)` | Navbar (scrolled) and its mobile dropdown |
| `shadow-card-hover` | `0 2px 4px rgb(0 0 0 / .04), 0 12px 32px -8px rgb(0 0 0 / .10)` | Cards on hover |

No borders on cards (the shadow separates them). The navbar, mobile menu and footer use `line`.

## 5. Components

**Buttons** (`.btn`) are pills, 44px tall, `px-5`, `text-sm` 500.
- *Primary* (`.btn-primary`): `bg-ink text-on-ink`, hover `bg-ink-hover`.
- *Secondary* (`.btn-secondary`): `bg-surface text-ink`, hover `bg-surface-hover`. A trailing arrow,
  where there is one, nudges 2px on hover.
- *Icon button* (`.btn-icon`): 40px circle, `text-ink`, hover `bg-surface`.
- *Focus:* 2px `ink` outline, 2px offset. *Disabled:* 40% opacity.

**Navbar:** a floating pill, `fixed` 16px from the top, centered, max 1176px wide (the content width
minus 24px) with 12px side margins on phones and 20px from `md`, 56px tall, `rounded-full`, padding
16px left (24px from `sm`) and 8px right. Below `md` it's two columns, and from `md` three:
- **Left:** the nickname "Mahbub" (17px semibold `ink`).
- **Center:** Work / Experience / Skills / About / Contact (15px 500 `ink`, `px-3 py-1.5` pills, `muted` on
  hover). The section in view gets a `surface` pill behind it (`aria-current="location"`, scroll-spy).
- **Right:** the theme toggle, then a black Resume download pill: a 40px icon circle at `md`, icon plus
  "Resume" from `lg` (15px 500, 10px 18px padding, `ink-hover` on hover). Hidden if the PDF is missing.

Fully transparent at the top of the page. After 20px of scroll it fades in (200ms) to frosted glass:
`canvas` at 70% with a 12px backdrop blur, a 1px `line` border at 60%, and `shadow-nav`. It also
narrows to at most 960px (300ms). Under 768px the links and the Resume button move into a
`rounded-card` dropdown (`canvas`, `line` border, `shadow-nav`, 48px rows) opened by a 44px menu icon button. It
closes on link click, Escape or an outside click. A 96px spacer keeps content clear of the bar.

**Theme toggle:** a `surface` pill with two 32px buttons (sun, moon; `muted`, `ink` when active or
hovered) and a sliding `canvas` thumb with `shadow-card` (`line-strong` in dark) that moves in 250ms.
Hidden without JavaScript.

**First screen** (`index.astro`): the hero and the stack row share one block that is exactly the screen's
height below the navbar (`min-h-[calc(100svh-6rem)]`; `svh` so it doesn't jump when a phone's address bar
hides). The hero takes the free space with its content centered vertically; the stack row sits at the
bottom (`pt-16 pb-10`, `md:pt-20 md:pb-12`), and "Selected work" starts just below the fold. On screens too
short for the content the block grows instead of squeezing. On screens 700px tall or less (an iPhone SE, a
phone held sideways) the spacing tightens: the hero drops its `pt-6` and the stack row uses `pt-8 pb-6`, so
the first screen still fits a 375×667 phone.

**Hero:** two columns from `lg`, `pt-6`. Left column, top to bottom:
1. Status badge.
2. "Hey, I'm / Mahbubur Rahman" in `text-display`, kept on one line each.
3. The role line: "A/An" plus a `muted` role that types out and backspaces through `profile.roles`,
   with a blinking 2px caret.
4. The short bio, `text-base muted`, max 512px.
5. Spotify row (`SpotifyNowPlaying.astro`), 12px below the bio: one `text-sm muted` line linking to the song
   (new tab): the 16px Spotify logo in its brand green, "Now playing" or "Last played" in `ink` at 80% opacity,
   weight 500, an em dash, then "Title · Artists", cut off with an ellipsis (max 512px). `ink` on hover.
   Its 20px line is reserved from the start, so the hero doesn't move when it fills in; it fades in
   (300ms) once `/api/now-playing` answers and stays hidden if there's nothing to show. It refreshes
   every 60 seconds while the tab is visible. A failed check (Spotify down, network error) leaves the
   current song in place. A paused song counts as "Last played".
6. A row of 32px `surface` icon pills (GitHub, LinkedIn, LeetCode, Codeforces, Resume download), 24px
   below the Spotify row. Each slides its label open on hover or focus. The hero has no buttons; the
   navbar links lead to Work and Contact.

The right half is empty: it anchors the background's 3D shape (`data-shape-anchor`).

**Status badge:** pill, `bg-surface`, `text-sm` 500, a 8px `live` dot with a soft ping.

**Stack row** ("My everyday stack"): a centered eyebrow, then 12 brand logos at 28px, 32px apart (48px
from `md`), 28px between rows, names in `sr-only` and `title`. Logos rest as flat silhouettes
(`brightness(0)`, 56% opacity; inverted at 55% in dark) and show full brand color on hover.

**Panel** (`.panel`): `bg-surface rounded-panel p-3 md:p-6`. Used for Contact (with `.panel-glass`),
the 404 page and the case-study "Next project" link. Other sections place glass cards directly on
the page.

**Card** (`.card`): `bg-card rounded-card shadow-card`, almost always with `.card-glass`.

**Tag** (`.tag`): `rounded-full bg-surface px-3 py-1 text-sm text-ink`, optionally with a 13px `muted`
logo (case-study tech stack). Project cards use outlined tags instead (below).

**Project card** (Work): a glass card, `p-2`, that lifts 4px with `shadow-card-hover` on hover (300ms).
The grid is one column, two from `md`. Every card has the same layout: image on top, text below, a
`text-h3` heading and the links row at the bottom.
- *Image well* (`ProjectVisual.astro`): `rounded-well bg-surface`.
  - **With an image:** the project image fills a 16:9 well. It is a 1600x900 WebP at
    `public/projects/<slug>.webp`, exported from the `<slug>.svg` original. It is decoded in the
    background after page load so it appears with its card, fills the well (`object-cover object-top`)
    and zooms 2% on hover.
  - **Without an image:** a 16:10 well shows up to 5 stack logos as slightly rotated `canvas` tiles over
    an 18px `line-strong` dot grid. Logos are grayscale at 75% (inverted at 60% in dark) and turn full
    color and straighten on hover. An award shows as a black pill in the well's bottom-left, only on
    this placeholder, since a project image carries its own award.
- *Body:*
  - A meta line: `01` in `ink`, a 1px separator, then `subtitle · year` in `text-xs muted`.
  - The title.
  - The one-line **result** (real numbers only) beside a 20px `surface` circle holding a trend icon.
  - Outlined stack tags (`border-line`, `text-xs muted`).
  - A `line` divider, then links: Code (or Frontend / Backend) with a GitHub glyph, Live site ↗, and a
    `muted` "Case study" label on the right that turns `ink` on card hover. The label is hidden on phones
    when there are more than two links.
- The whole card links to `/work/<slug>` through the title's stretched `::after`.

**Case-study page** (`/work/[slug]`):
- *Header:*
  - An "All work" back pill (36px secondary, with a 44px tap area).
  - Eyebrow `Case study · subtitle · year`, the `text-h1` title, and the result as an 18px `muted` line.
  - "Visit live site" (primary) and code buttons (secondary, GitHub glyph): "Frontend code" / "Backend code", or
    "Code on GitHub" for a single repo. On phones they sit two per row in a grid (an odd count gives the first one
    a full row); from `sm` they wrap in one row.
  - A glass card holding the banner well. The banner shows logos in full color; without an image the
    well is 16:10, 21:8 from `md`.
- *Main column* (8 of 12 from `lg`), four glass cards numbered with an eyebrow:
  - 01 The problem.
  - 02 My role.
  - 03 The approach: a 2-column grid of architecture layers in `surface` wells, then the feature list
    with small check circles.
  - 04 The result: an inverted `bg-ink` card with `on-ink` text and no shadow.
- *Sidebar* (4 of 12, sticky from `lg`): a Tech stack card with logo tags and, when the project has one,
  an Award card.
- *Footer link:* a full-width "Next project" glass panel with the next title in `text-h2`, its result, and a
  48px `ink` arrow circle that nudges right on hover. The last project wraps to the first.

**Experience:**
- *Timeline card:* one glass card with `line` dividers, one row per role, then the degree. Each row has:
  - A 40px icon circle: `ink` filled with a briefcase when current, `surface` otherwise (a graduation
    cap for education).
  - The period and a "Current / Past / Education" label.
  - The title, organization and a one-paragraph body.
  - On phones the rows stack; from `md` the date column is 220px.
- *Achievements card:* a header with the year range, then the first three achievements. Each has a 20px
  Lucide icon (trophy for projects, award for qualifiers, medal otherwise), the award, the event and
  category in `muted`, and a `surface` date pill.

**Skill tiles:**
- *Tabs:* pill tabs (All / Frontend / Backend / Tools / Languages, 44px tall). On phones they form one row
  that scrolls sideways, edge to edge, with no visible scrollbar and a fade at the right edge. The active
  tab is `bg-ink text-on-ink`, the others `bg-surface`. Arrow keys, Home and End move between tabs.
- *Grid:* a centered wrap of small square `card` tiles with `rounded-tile` corners: 4 per row on phones,
  6 from `sm`, 8 from `md`, 10 from `lg`, with 6px gaps (8px from `sm`). A partial last row sits in the
  middle.
- *Tile:* a centered 24px logo (20px on mobile) shown as a flat silhouette at 56% opacity at rest (the
  same as the stack row), with the name below. On hover the logo goes to full brand color and the tile
  lifts 3px with `shadow-card-hover`.
- *Switching tabs* fades tiles out and in (200ms opacity and scale to 0.96).

**About:**
- *Portrait card* (4 of 12 from `lg`): the round avatar, the full name in `text-h3`, "headline · location"
  in `muted`, and the tagline in italic `muted`.
- *Story card* (8 of 12): eyebrow, heading and three paragraphs in `ink` at 85%.
- *Stat cards:* three across at every width, each a glass card with the number in `text-h2` and a label
  in `text-xs` (`text-sm` from `sm`) `muted`. They show years building software, Codeforces problems solved, and the
  technology count from `skills` in `tech.ts`.

**Contact:** a centered glass panel with an eyebrow, a heading and one `muted` line, then a 48px primary
email button with a mail icon, and "location · phone" in `muted` beneath it. Below that is a row of
44px `canvas` profile pills with `shadow-card`: GitHub, LinkedIn, Twitter (X glyph), LeetCode and
Codeforces, each with a ↗ that nudges on hover.

**Footer:** `line` top border, `text-sm muted`: "© year Md. Mahbubur Rahman. Designed and built by me."
and "Back to top ↑".

## 6. Imagery & icons

- **UI icons:** Lucide, 1.75px stroke (2–2.25px for tiny ones), 12–20px.
- **Tech logos:** Simple Icons (CC0) paths through `Glyph.astro`, either in `currentColor` or in brand
  color (`brand`), muted at rest as described above. The LinkedIn glyph is inlined in `tech.ts`.
- **Portrait:** a round photo (`/avatar.webp`, 288px). It displays at 112px (144px from `md`). Until
  it exists, an "MR" monogram circle in `surface` is shown.
- **Project images:** see the project card above. Until a project has one, its well shows the stack-logo
  placeholder.

## 7. Motion

Fade-up on scroll (`[data-reveal]`): 16px translate and opacity over 600ms with `cubic-bezier(.2,.7,.2,1)`,
with a `--reveal-delay` stagger:
- Hero items go in 60ms steps.
- The stack row waits 360ms so it follows the hero.
- Work cards alternate 0 and 60ms.
- Blocks already on screen at load reveal immediately.

Card hover: 200–300ms shadow and lift. Everything is disabled under `prefers-reduced-motion`, and
content is visible without JavaScript (the hidden state needs the `.js` class).

**Background animation** (`src/components/ScrollBackground.astro`, mounted in the layout on every page):
a fixed full-screen canvas behind all content (`z-index: -1`, no pointer events), drawn only in `ink`
at about 4–22% opacity. It has three parts:
- **Dot grid:** drifts with scroll, streaks with scroll speed and parts around the pointer.
- **Shape:** a wireframe icosahedron with a counter-rotating octahedron and a dashed orbital ring. It
  rotates slowly and glides across the page as you scroll. At the top of the home page, from 1024px, it
  sits centered in the hero's empty right half, level with the hero text, and eases onto its glide path
  as the hero scrolls away. Below 1024px it draws at 45% strength.
- **Ruler ticks:** on the right edge, from 768px.

Under `prefers-reduced-motion` it draws static frames, redrawn on scroll, with no idle spin, streaks
or pointer effect.

**Pet** (`public/oneko/oneko.js`, loaded from `Base.astro` on every page when `enabled` in
`src/data/pet.ts`): an oneko pixel pet, 32px from a 256×128 sprite sheet (`oneko-<id>.gif`), drawn
`pixelated`, `fixed` above everything (`z-index: 99999`) and `aria-hidden`. Its behavior follows the
oneko on the reference site (ramx.in), with tap support added.
- **Movement:** on a first visit it starts in the top-left corner (32, 32), as in the reference. It chases the mouse pointer on
  desktop and walks to where you tap on touch screens (a scroll doesn't count as a tap). It updates
  at 10 frames a second, stays inside the window, and can walk anywhere, including over the
  navbar, except your name in the hero. Elements marked `data-oneko-dodge` (only an inline-block
  span around the name in the hero `h1`; "Hey, I'm" is free to walk over) are obstacles with 16px of padding (half the cat): when its path would cross one,
  the cat walks around it along the edge (over or under, or round an end, whichever way is shorter and has room; if neither has room it waits at the edge), never stops on them, can't be dropped on them, and walks out if the page
  scrolls one under it while it's awake.
- **Idle:** near its target it sits, and now and then it falls asleep, scratches itself or scratches
  the edge of the screen.
- **Hover or single click:** it scratches itself once (one pass of the three scratch frames, about
  0.6s) each time the mouse moves onto it, and each time it's clicked or tapped. Then it sits still,
  even if the mouse stays on it. Not while asleep.
- **Drag:** press and drag it with a mouse or finger. It shows the alert pose while held and
  scratches against the drag direction, then stays where it's dropped.
- **Double-click or double-tap it:** it falls asleep where it is. Do it again to wake it.
- **A pet a day:** the pets in `variants` in `src/data/pet.ts` (Cat `classic`, Tora `tora`, Dog
  `dog`) take turns in that order, a different one each day, changing at the visitor's local
  midnight. Everyone sees the same pet on the same date. They all share the same sprite layout, so
  they move and behave the same.
- **Choose a pet:** right-click it, or long-press it (half a second, held still) on a touch screen,
  to open the pet picker. The pet picked is kept for the rest of that day; the next day the daily
  pet takes over again.
- **Memory:** its position carries over from page to page (`sessionStorage`, `oneko:position`), its
  sleep state across visits (`localStorage`, `oneko:forceSleep`), and a picked pet for that day
  (`localStorage`, `oneko:variant` as `{ variant, day }`).
- **Look:** the original sprites at full strength in both themes.
- **Reduced motion:** it isn't shown under `prefers-reduced-motion`.

**Snowfall** (`src/components/Snowfall.astro`, mounted in `Base.astro` on every page when `enabled` in
`src/data/snow.ts`): a fixed full-screen canvas over the content and under the navbar (`z-index: 40`,
no pointer events, `aria-hidden`). It aims to look like snow filmed by a camera:
- **Flakes:** small, lumpy, irregular blobs, lacy and partly see-through with a denser middle (no
  crystal shapes, no perfect circles). 12 shapes, drawn once per theme from a seeded random: 8 fairly
  crisp and 4 out of focus (far flakes and some of the nearest), each with a slight squash.
- **Depth:** far flakes are tiny, slow and dim; near ones are bigger, brighter and faster
  (parallax). About 4% are big, soft, see-through discs passing right in front of the "lens". Flakes
  are drawn far to near, so near ones pass in front.
- **Motion blur:** each flake is stretched along its direction of travel by about the distance it
  moves in a frame, as a camera sees falling snow.
- **Air:** a shifting breeze (drifting slightly right) and gusts that come and go, rolling across the
  screen as a wave; slow eddies that carry nearby flakes together, swirl them and now and then lift
  them; and each flake's own small flutter. Flakes follow the air with some inertia. Near flakes
  twinkle slightly as they tumble.
- **Settings** in `src/data/snow.ts`: `enabled` (off removes the canvas and its script), `density`
  (1 is about 75 flakes on a phone, 165 at 1440×900, 215 at 1920×1080 and 300 at 2560×1440; it grows
  more slowly than the window area so big screens aren't crowded; 40 to 400), and `interactive`.
- **Interaction:** flakes swirl away from the pointer (or a finger while touching), except the
  foreground discs; near flakes shift more than far ones as the page scrolls.
- **Look:** white in dark mode; icy blue (`rgb(120 155 205)`) in light mode, where white would
  vanish, with the foreground discs at 55%. It switches with the theme.
- **Speed:** steps in 60fps units, so it falls at the same speed on 120Hz screens.
- **Reduced motion / no JavaScript:** it isn't shown.

**Pet picker** (`src/components/PetPicker.astro`, a modal `<dialog>`, focused itself on open): a `card`, `rounded-card`,
`shadow-nav`, at most 384px wide (20px from the screen edges on phones), over a 35% black backdrop.
A `text-h3` "Choose your pet", a `text-sm muted` hint, and a 40px close icon button. Below, three
`rounded-tile` `surface` buttons in a row, each with the pet's idle frame at 2× (64px, `pixelated`)
over its name in `text-sm` 500. Hover: `surface-hover`. The current pet is `card` with a 2px `ink`
inset ring and `aria-pressed="true"`. Choosing a pet switches it at once and closes the picker;
Escape, the close button or a click on the backdrop close it too.

## Avoid

Accent colors, decorative gradients, emoji icons, skill progress bars, colored per-technology badges,
icons inside headlines, and borders plus shadows on the same card. Frosted glass (backdrop blur)
belongs to the navbar only. Cards and panels use the plain 88% `card-glass` / `panel-glass` fills
without blur.

## Touch targets

Every link or button is at least 44px tall. Text links inside rows (project card links, the phone
number, "Back to top") use `min-h-11` with negative vertical margin where needed, so the row's visual
spacing doesn't change. Some controls stay 32px visually and get a 44px-tall hit area from a `::before`
overlay: the hero's profile pills, the theme toggle's buttons, the desktop navbar links (32px) and Résumé button
(40px), and the case-study "All work" pill. The navbar's name link is 44px tall inside the 56px bar.

## 404 page

`src/pages/404.astro`: the navbar, then one centered `panel` with a `404` eyebrow, a `text-h1`
headline, a `lead` line, a primary "Go to the home page" button and a "See my work" `canvas` pill with
`shadow-card`.
