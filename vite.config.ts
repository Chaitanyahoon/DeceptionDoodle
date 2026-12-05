import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import wordsHandler from './api/words'
import iceServersHandler from './api/ice-servers'
import roomsHandler from './api/rooms'

const resolveSiteOrigin = (): string => {
  const raw =
    process.env.VITE_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : '') ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : '');
  return raw ? raw.replace(/\/+$/, '') : '';
};

const seoMetadataPlugin = (): Plugin => {
  let outDir = 'dist';

  return {
    name: 'deception-doodle-seo-metadata',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html) {
      const origin = resolveSiteOrigin();
      return html
        .replaceAll('__SITE_ORIGIN__', origin)
        .replace(
          '<!--__CANONICAL_TAG__-->',
          origin ? `<link rel="canonical" href="${origin}/" />` : ''
        )
        .replace(
          '<!--__OG_URL_TAG__-->',
          origin ? `<meta property="og:url" content="${origin}/" />` : ''
        );
    },
    writeBundle() {
      const origin = resolveSiteOrigin();
      if (!origin) return;

      const robotsPath = path.join(outDir, 'robots.txt');
      if (fs.existsSync(robotsPath)) {
        const current = fs.readFileSync(robotsPath, 'utf8').trimEnd();
        if (!current.includes('Sitemap:')) {
          fs.writeFileSync(robotsPath, `${current}\nSitemap: ${origin}/sitemap.xml\n`, 'utf8');
        }
      }

      const sitemapXml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <url>',
        `    <loc>${origin}/</loc>`,
        '    <changefreq>weekly</changefreq>',
        '    <priority>1.0</priority>',
        '  </url>',
        '</urlset>',
        ''
      ].join('\n');
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf8');
    }
  };
};

const localApiPlugin = (): Plugin => ({
  name: 'deception-doodle-local-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const reqPath = (req.url || '').split('?')[0];
      if (reqPath === '/api/words') {
        await wordsHandler(req, res);
        return;
      }
      if (reqPath === '/api/ice-servers') {
        await iceServersHandler(req, res);
        return;
      }
      if (reqPath === '/api/rooms') {
        await roomsHandler(req, res);
        return;
      }
      next();
    });
  }
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, val] of Object.entries(env)) {
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }

  return {
    plugins: [react(), localApiPlugin(), seoMetadataPlugin()],
    css: {
      postcss: {
        plugins: [
          tailwindcss,
          autoprefixer,
        ],
      },
    },
  };
});
