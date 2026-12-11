/**
 * Genera capturas de la orientación del personaje y la cámara (W y S).
 * Sirve para comprobar a ojo que el frente del modelo mira hacia donde camina.
 *
 * Uso: npm run build && node e2e/capturas-orientacion.mjs
 * Salida: docs/capturas/orientacion/
 */
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'docs', 'capturas', 'orientacion');
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml' };
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'es-AR' })).newPage();
await page.route('**/*', async (route) => {
  const url = new URL(route.request().url());
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/' || rel.endsWith('/')) rel += 'index.html';
  const file = path.join(DIST, rel);
  if (!existsSync(file)) return route.fulfill({ status: 404, body: 'nf' });
  return route.fulfill({ status: 200, body: await readFile(file), contentType: MIME[path.extname(file)] ?? 'application/octet-stream' });
});

await page.goto('http://app.local/');
await page.waitForFunction(() => document.querySelector('aside')?.textContent.includes('ready'), null, { timeout: 30000 });
await page.waitForFunction(() => document.elementFromPoint(640, 360)?.tagName === 'CANVAS', null, { timeout: 15000 });
await page.mouse.click(640, 360);
await page.getByRole('button', { name: /Diagnóstico/ }).click(); // cierra el panel, no tapa al personaje
await page.waitForTimeout(800);

// Recorte centrado en el personaje (la cámara lo sigue, así que siempre está al centro).
const clip = { x: 440, y: 180, width: 400, height: 380 };
const position = async () => {
  const text = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('aside [class*="row"]')];
    return rows.find((r) => r.children[0].textContent.includes('Posición'))?.children[1].textContent ?? '';
  });
  return text;
};

await page.screenshot({ path: path.join(OUT, '1-quieto.png'), clip });

await page.keyboard.down('KeyW');
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(OUT, '2-caminando-W.png'), clip });
console.log('W -> posición', await position());
await page.keyboard.up('KeyW');
await page.waitForTimeout(2000);

await page.keyboard.down('KeyS');
await page.waitForTimeout(2500);
await page.screenshot({ path: path.join(OUT, '3-caminando-S.png'), clip });
console.log('S -> posición', await position());
await page.keyboard.up('KeyS');

await browser.close();
console.log('Capturas en', OUT);
