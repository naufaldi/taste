import { SAVES, TOPIC_ORDER } from '../data/saves';

const site = 'https://taste.naufaldi.com';
const staticRoutes = ['/', '/topics', '/notes', '/about'];

export function GET() {
  const routes = [
    ...staticRoutes,
    ...TOPIC_ORDER.map((topic) => `/topics/${topic}`),
    ...SAVES.map((save) => `/${save.slug}`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((route) => `  <url><loc>${site}${route}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
