// @ts-check
import { defineConfig, envField } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import vercel from '@astrojs/vercel';

export default defineConfig({
  // Pages stay static; only routes that set `prerender = false` (the Spotify endpoint) run on the server.
  adapter: vercel(),

  env: {
    schema: {
      // Spotify "now playing" in the hero. Set them in .env locally and in the host's environment
      // variables in production; see README. Without them the hero simply hides the Spotify row.
      SPOTIFY_CLIENT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      SPOTIFY_CLIENT_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      SPOTIFY_REFRESH_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },

  vite: {
    plugins: [tailwindcss()]
  }
});
