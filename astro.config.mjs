import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const fileEnv = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');

export default defineConfig({
  site: process.env.SITE_URL ?? fileEnv.SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap({ lastmod: new Date() })],
});
