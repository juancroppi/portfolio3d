/**
 * Captura vistas de los cinco sectores del mundo natural navegando con los controles reales.
 * Uso: node e2e/capturas-mundo.mjs (requiere `npm run build` previo).
 */
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'docs', 'capturas', 'mundo-002');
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

async function holdKeys(page, keys, ms) {
  for (const k of keys) await page.keyboard.down(k);
  await page.waitForTimeout(ms);
  for (const k of keys) await page.keyboard.up(k);
  await page.waitForTimeout(400);
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'es-AR' });
  const page = await ctx.newPage();
  await routeDist(page);
  await page.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2800);

  // Cerrar el panel de diagnóstico para capturas limpias del paisaje.
  const toggleBtn = page.locator('aside button').first();
  if (await toggleBtn.isVisible()) await toggleBtn.click();
  await page.waitForTimeout(300);

  // 1. Pradera central (vista inicial hacia el Obelisco, Mirador y Montañas)
  await page.screenshot({ path: path.join(OUT, '01-pradera-central.png') });

  // 2. Hacia el Bosque (oeste, tecla A/izquierda y luego W)
  await holdKeys(page, ['Shift', 'KeyA'], 3400);
  await holdKeys(page, ['KeyW'], 1400);
  await page.screenshot({ path: path.join(OUT, '02-bosque.png') });

  // 3. Regresar al centro y girar hacia el Lago y Muelle (este/sureste)
  await page.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2400);
  if (await toggleBtn.isVisible()) await toggleBtn.click();
  await page.waitForTimeout(200);
  await holdKeys(page, ['Shift', 'KeyD', 'KeyS'], 2400);
  await holdKeys(page, ['Shift', 'KeyD'], 2000);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT, '03-lago-muelle.png') });

  // 4. Hacia el Puente y Montañas (noreste)
  await page.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2400);
  if (await toggleBtn.isVisible()) await toggleBtn.click();
  await page.waitForTimeout(200);
  await holdKeys(page, ['Shift', 'KeyW', 'KeyD'], 3000);
  await holdKeys(page, ['Shift', 'KeyW'], 2200);
  await page.screenshot({ path: path.join(OUT, '04-puente-montanas.png') });

  // 5. Subida al Mirador (norte-noroeste)
  await page.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2400);
  if (await toggleBtn.isVisible()) await toggleBtn.click();
  await page.waitForTimeout(200);
  await holdKeys(page, ['Shift', 'KeyW'], 2000);
  await holdKeys(page, ['Shift', 'KeyW', 'KeyA'], 2200);
  await holdKeys(page, ['Shift', 'KeyW'], 3500);
  await page.screenshot({ path: path.join(OUT, '05-mirador.png') });

  console.log('Capturas del mundo guardadas en', OUT);
} finally {
  await browser.close();
}
