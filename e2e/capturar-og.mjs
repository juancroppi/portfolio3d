/**
 * Genera `public/og-image.png` (1200×630) a partir de la pantalla de inicio real.
 * Se usa como imagen de previsualización al compartir el sitio (WhatsApp, LinkedIn, etc.).
 *
 * Uso: `npm run build` y luego `node e2e/capturar-og.mjs`.
 * Después volver a ejecutar `npm run build` para copiar la imagen a `dist/`.
 */
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'public', 'og-image.png');
const ORIGIN = 'http://app.local/';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

async function routeDist(page) {
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'app.local') return route.abort();
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/' || rel.endsWith('/')) rel += 'index.html';
    const file = path.join(DIST, rel);
    if (!file.startsWith(DIST) || !existsSync(file)) return route.fulfill({ status: 404, body: 'not found' });
    const body = await readFile(file);
    return route.fulfill({ status: 200, body, contentType: MIME[path.extname(file)] ?? 'application/octet-stream' });
  });
}

const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

try {
  const ctx = await browser.newContext({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
    locale: 'es-AR',
  });
  const page = await ctx.newPage();
  await routeDist(page);
  await page.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
  // Deja tiempo a que cargue el mundo 3D y el personaje de la vista previa.
  await page.waitForTimeout(5000);
  await page.screenshot({ path: OUT, type: 'png' });
  console.log(`OK  ${path.relative(ROOT, OUT)}`);
  await ctx.close();
} finally {
  await browser.close();
}
