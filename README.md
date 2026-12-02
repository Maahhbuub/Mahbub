# Mahbub — portfolio

The personal portfolio of Md. Mahbubur Rahman, a full-stack software engineer in Dhaka. It has a
one-page home (hero, selected work, about, experience, skills, contact) and a case-study page for
each project.

Built with [Astro](https://astro.build) and [Tailwind CSS v4](https://tailwindcss.com). Every page is
static: no framework runtime, and a few small scripts for the navbar, theme toggle, hero
typewriter, skill filter, scroll reveal, background animation and the pet. The one exception is a
small server endpoint, `/api/now-playing`, behind the Spotify row in the hero, so the site is
deployed on [Vercel](https://vercel.com) with `@astrojs/vercel`.

## Running it

Requires Node.js 22.23.4 or newer.

```sh
npm install
npm run dev            # dev server at http://localhost:4321 (pages and the Spotify endpoint)
npm run build          # build for Vercel into ./.vercel/output
npm run spotify:auth   # one-time: get the Spotify refresh token (see below)
```

`npm run preview` doesn't work with the Vercel adapter; use `npm run dev`, or a Vercel preview
deployment.

## Spotify "Now playing"

Under the profile links, the hero shows the song you're playing on Spotify, or the last one you
played, linking to it. It updates every minute. The browser asks `/api/now-playing`
(`src/pages/api/now-playing.ts`), which runs on the server, so your Spotify keys never reach the
page. Until the three variables below are set, the row stays hidden and the rest of the site works
as usual.

1. Create an app at the [Spotify developer dashboard](https://developer.spotify.com/dashboard).
   Set the redirect URI to exactly `http://127.0.0.1:8888/callback` and tick Web API.
2. Copy `.env.example` to `.env` and fill in `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`.
3. Run `npm run spotify:auth`, open the link it prints and approve. It only asks to read what you're
   playing and what you played recently. Put the `SPOTIFY_REFRESH_TOKEN` it prints into `.env`.
4. Restart `npm run dev`. The row appears once you've played something.
5. On Vercel, add the same three variables under Project → Settings → Environment Variables, then
   redeploy.

Keep `.env` out of git (it's in `.gitignore`). If the refresh token ever leaks, remove the app's
access in your Spotify account settings and run `npm run spotify:auth` again.

## Editing content

All text comes from TypeScript data files in `src/data/`, so most updates don't touch any components.

| File | What it drives |
|---|---|
| `profile.ts` | Name, headline, location, tagline, stats, asset paths (avatar, résumé) |
| `contact.ts` | Email and phone in the Contact section |
| `social-links.ts` | GitHub, LinkedIn, Twitter, LeetCode and Codeforces links |
| `experience.ts`, `education.ts`, `achievements.ts` | The Experience timeline and awards |
| `competitive-programming.ts` | Codeforces numbers in About |
| `pet.ts` | `enabled` switches the oneko pet on or off on every page; `variants` lists the pets, which take turns one per day, and visitors can pick another for the day (right-click or long-press the pet) |

Projects live in `src/data/projects.ts`: stack, features, architecture, links, screenshot path, and
each case study's one-line result, problem, role and outcome (`caseStudy`). A project only gets a
card if it has a `caseStudy`. Keep the numbers real.

The skill list (by category) lives in `src/data/tech.ts` as `skills`, next to the logos. It drives
the Skills grid and the technology count in About.

## Images and files

Put these in `public/`. Each one appears automatically once its file exists:

- `Mahbub.pdf`: the résumé behind the Resume buttons in the navbar and the hero. They hide if the file is missing.
- `avatar.webp`: the portrait in About (288px WebP; the path is `assets.avatar` in `src/data/profile.ts`).
  Until it exists, an "MR" monogram is shown.
- Project images at the `image` path in `src/data/projects.ts` (for example
  `public/projects/wanderlust.webp`, 1600x900). Until one exists, the card shows the project's tech logos.
  The `.svg` files next to them are the editable originals; the site uses a WebP exported from each one,
  because phones are slow to draw the SVGs' blurred shadows. Re-export the WebP after editing an SVG.

## Project structure

```text
public/               Static files served as-is
src/
  data/               Site content, projects (projects.ts) and tech logos (tech.ts)
  components/         One component per section, plus Nav, Footer and helpers
  layouts/Base.astro  <head>, SEO and structured data, skip link, scroll reveal
  pages/              index, work/[slug] (case studies), 404, api/now-playing (Spotify, server)
scripts/              spotify-auth.mjs: one-time Spotify refresh token helper
  styles/global.css   Design tokens (Tailwind @theme) and shared classes
DESIGN.md             The design system
```

## Design system

`DESIGN.md` describes the look: a white page, near-black type, translucent white cards over a faint
animated background, pill buttons, light and dark themes, and no accent color. The tokens live in `src/styles/global.css`. Tailwind's default
colors, type scale and shadows are switched off, so only the named tokens (`ink`, `muted`,
`surface`, `text-h2`, `shadow-card` and so on) can be used. Add a new value to the tokens and to
`DESIGN.md` rather than using a one-off.

## Deploying

Import the GitHub repository in Vercel; it detects Astro and needs no build settings. Add the three
Spotify variables (see above). The pages are served as static files and only `/api/now-playing`
runs as a function; it's cached at the edge for 30–60 seconds, so Spotify is asked at most about
once or twice a minute however many people visit.

To host elsewhere, swap the adapter in `astro.config.mjs` (`@astrojs/netlify`,
`@astrojs/cloudflare` or `@astrojs/node`) and set the same variables there. A host with no server
functions at all (GitHub Pages) can serve the pages but not the Spotify row.

Before deploying, set your domain as `site` in `astro.config.mjs`:

```js
export default defineConfig({
  site: 'https://your-domain.com',
  // ...
});
```

That enables the canonical URL and `og:url` tags, which are skipped while `site` is unset.

## Credits

- Font: [Hanken Grotesk](https://fonts.google.com/specimen/Hanken+Grotesk), self-hosted via Fontsource
- Icons: [Lucide](https://lucide.dev); tech logos from [Simple Icons](https://simpleicons.org) (CC0)
- Cat: [oneko.js](https://github.com/adryd325/oneko.js) by adryd325 (MIT), in `public/oneko/`, with the drag and double-click-to-sleep behavior of the oneko on [ramx.in](https://www.ramx.in), adapted to follow taps and remember its position between pages. Dog and Tora sprites from [spicetify-oneko](https://github.com/kyrie25/spicetify-oneko) by kyrie25 (MIT)
