import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Social previews need absolute URLs. Vercel provides the production domain at build time.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = domain ? `https://${domain}` : '';

export default defineConfig({
  plugins: [react(), tailwindcss(), { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE__', site) }],
});
