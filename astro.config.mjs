// @ts-check
import { defineConfig } from 'astro/config';
import { fileURLToPath, URL } from 'node:url';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://taste.naufaldi.com',
  integrations: [
    react(),
    // proto:skills. Dev-only review routes for the Skills section; never injected into `astro build`.
    {
      name: 'proto-skills',
      hooks: {
        'astro:config:setup': ({ command, injectRoute }) => {
          if (command !== 'dev') return;
          injectRoute({ pattern: '/proto/skills', entrypoint: './src/proto/skills/index.astro' });
          injectRoute({ pattern: '/proto/skills/[slug]', entrypoint: './src/proto/skills/skill.astro' });
        },
      },
    },
    // end proto:skills
  ],

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: { 'next/link': fileURLToPath(new URL('./src/lib/next-link.tsx', import.meta.url)) },
    },
  }
});
