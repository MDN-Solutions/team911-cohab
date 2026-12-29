import type { APIRoute } from 'astro';
import { PREVIA, INDEXAR } from '../lib/site';

export const GET: APIRoute = ({ site }) =>
  new Response(
    PREVIA
      ? 'User-agent: *\nDisallow: /\n'
      : `User-agent: *\nAllow: /\n${site && INDEXAR ? `\nSitemap: ${new URL('/sitemap-index.xml', site).href}\n` : ''}`,
  );
