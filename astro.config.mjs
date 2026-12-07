// @ts-check
import { defineConfig } from 'astro/config';
import { fileURLToPath, URL } from 'node:url';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://taste.naufaldi.com',
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: { 'next/link': fileURLToPath(new URL('./src/lib/next-link.tsx', import.meta.url)) },
    },
  }
});
