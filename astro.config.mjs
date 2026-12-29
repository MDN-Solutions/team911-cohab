import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL é o domínio final (ex.: https://dominio-da-equipe.com.br). Só com ela o site entra no Google (sitemap e indexação).
// Sem ela, na Vercel, usa o endereço provisório do projeto, com noindex.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL || (vercel ? `https://${vercel}` : undefined);
const previa = process.env.PREVIA === '1';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { assets: 'ativos', inlineStylesheets: 'auto' },
  integrations: process.env.SITE_URL && !previa ? [sitemap()] : [],
  devToolbar: { enabled: false },
});
