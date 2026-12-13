import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import vercel from './vercel.json' with { type: 'json' };

// Social previews need absolute URLs. Vercel provides the production domain at build time.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = domain ? `https://${domain}` : '';

export default defineConfig({
  // Small font files would be inlined as data: URLs, which `font-src 'self'` blocks.
  build: { assetsInlineLimit: 0 },
  // The preview server sends the production headers, so the browser checks run under the same policy.
  preview: { headers: Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value])) },
  plugins: [
    react(),
    tailwindcss(),
    { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE__', site) },
  ],
});
