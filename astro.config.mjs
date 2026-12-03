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
    // proto:why-great (issue #11). Dev-only review route; never injected into `astro build`.
    {
      name: 'proto-why-great',
      hooks: {
        'astro:config:setup': ({ command, injectRoute }) => {
          if (command === 'dev') injectRoute({ pattern: '/proto/why-great', entrypoint: './src/proto/why-great/index.astro' });
        },
      },
    },
    // end proto:why-great
  ],

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: { 'next/link': fileURLToPath(new URL('./src/lib/next-link.tsx', import.meta.url)) },
    },
  }
});
