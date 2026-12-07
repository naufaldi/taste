import type { APIRoute } from 'astro';
import { SAVES, TOPIC_ORDER } from '../data/saves';
import { SKILLS } from '../data/skills';

const staticRoutes = ['/', '/topics/', '/skills/', '/notes/', '/about/'];

export const GET: APIRoute = ({ site }) => {
  const routes = [
    ...staticRoutes,
    ...TOPIC_ORDER.map((topic) => `/topics/${topic}/`),
    ...SAVES.map((save) => `/${save.slug}/`),
    ...SKILLS.map((skill) => `/skills/${skill.slug}/`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((route) => `  <url><loc>${new URL(route, site).href}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
