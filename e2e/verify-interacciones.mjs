/**
 * Verificación en navegador real (Edge) de la Etapa 003:
 * - Proximidad a objetos interactivos en PC y móvil emulado.
 * - Indicación contextual en pantalla (sin superposiciones).
 * - Apertura con tecla E y cierre con Escape en PC.
 * - Apertura y cierre táctil en móvil (390×844).
 * - Capturas de la capa celeste, prompt contextual y modal abierto.
 */
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'docs', 'capturas', 'interacciones-003');
const ORIGIN = 'http://app.local/';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: Boolean(ok) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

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
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

try {
  // === 1. PC: caminar hacia el Cartel de bienvenida (4.5, 4.5), abrir con E, cerrar con Escape ===
  console.log('\n== Etapa 003 · PC (1280x720) ==');
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'es-AR' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await routeDist(page);
    await page.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2200);

    // Verificar pantalla de inicio y vista de detalle técnico antes de entrar a Jugar.
    const welcomeTitle = await page.locator('#welcome-title').textContent();
    check('Pantalla de inicio presenta el portfolio de Juan Croppi', Boolean(welcomeTitle?.includes('Juan Croppi')));
    await page.screenshot({ path: path.join(OUT, '00-bienvenida.png') });

    // Idioma: alternar con el botón flotante ES/EN, comprobar la traducción y volver a ES.
    const langBtn = page.getByRole('button', { name: /Idioma|Language/ });
    await langBtn.click();
    await page.waitForTimeout(200);
    const playInEnglish = await page.getByRole('button', { name: 'Play', exact: true }).isVisible();
    check('Cambiar a English traduce el menú inicial', playInEnglish);
    await langBtn.click();
    await page.waitForTimeout(200);

    await page.getByRole('button', { name: 'Portfolio profesional' }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, '00-detalle-tecnico.png') });
    await page.getByRole('button', { name: 'Volver al inicio' }).click();
    await page.waitForTimeout(250);

    await page.getByRole('button', { name: 'Jugar' }).click();
    await page.waitForTimeout(600);

    // Captura inicial con capa celeste y objetos interactivos visibles en la pradera.
    await page.screenshot({ path: path.join(OUT, '01-pc-capa-celeste-y-objetos.png') });

    // Acercarse al Cartel de bienvenida (0.0, 4.5): avanzar recto con W.
    const promptBtn = page.locator('[role="status"] button');
    for (let step = 0; step < 10; step++) {
      if (await promptBtn.isVisible()) break;
      await holdKeys(page, ['KeyW'], 260);
      await page.waitForTimeout(120);
    }

    const promptVisible = await promptBtn.isVisible();
    const promptText = promptVisible ? await promptBtn.textContent() : '';
    check('Al acercarse al Cartel aparece la indicación contextual', promptVisible, promptText?.trim() ?? '');
    await page.screenshot({ path: path.join(OUT, '02-pc-prompt-proximidad.png') });

    // Abrir con tecla E
    await page.keyboard.press('KeyE');
    await page.waitForTimeout(350);
    const dialog = page.locator('[role="dialog"]');
    const dialogOpen = await dialog.isVisible();
    const dialogTitle = dialogOpen ? await dialog.locator('h2').textContent() : '';
    check('Tecla E abre la ventana HTML de contenido', dialogOpen, dialogTitle ?? '');
    await page.screenshot({ path: path.join(OUT, '03-pc-modal-abierto.png') });

    // Cerrar con Escape
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    check('Tecla Escape cierra la ventana HTML', !(await dialog.isVisible()));

    // Alejarse y verificar que el prompt desaparece
    await holdKeys(page, ['Shift', 'KeyS'], 2200);
    await page.waitForTimeout(450);
    check('Al alejarse desaparece la indicación contextual', !(await promptBtn.isVisible()));
    check('Sin errores de página en PC', errors.length === 0, errors.join('; '));

    await ctx.close();
  }

  // === 2. Móvil emulado (390x844): proximidad, botón táctil Abrir y cierre táctil ===
  console.log('\n== Etapa 003 · Móvil emulado (390x844, hasTouch) ==');
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      locale: 'es-AR',
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await routeDist(page);
    await page.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: 'Jugar' }).tap();
    await page.waitForTimeout(800);

    // Acercarse al Cartel de bienvenida (0.0, 4.5): avanzar recto con W.
    const promptBtn = page.locator('[role="status"] button');
    for (let step = 0; step < 10; step++) {
      if (await promptBtn.isVisible()) break;
      await holdKeys(page, ['KeyW'], 260);
      await page.waitForTimeout(120);
    }

    const visible = await promptBtn.isVisible();
    const text = visible ? await promptBtn.textContent() : '';
    check('En móvil aparece el botón contextual de interacción', visible, text?.trim() ?? '');
    await page.screenshot({ path: path.join(OUT, '04-movil-prompt-tactil.png') });

    if (visible) {
      await promptBtn.tap();
      await page.waitForTimeout(350);
    }
    const dialog = page.locator('[role="dialog"]');
    const modalOpen = await dialog.isVisible();
    check('Tocar el botón contextual abre la ventana HTML en móvil', modalOpen);
    await page.screenshot({ path: path.join(OUT, '05-movil-modal-abierto.png') });

    if (modalOpen) {
      await dialog.getByRole('button', { name: 'Cerrar', exact: true }).tap();
      await page.waitForTimeout(300);
    }
    check('Tocar "Cerrar" cierra la ventana HTML en móvil', !(await dialog.isVisible()));
    check('Sin errores de página en móvil', errors.length === 0, errors.join('; '));

    await ctx.close();
  }

  const passed = results.filter((r) => r.ok).length;
  console.log(`\nResultado Etapa 003: ${passed}/${results.length} comprobaciones correctas`);
  if (passed !== results.length) process.exitCode = 1;
} finally {
  await browser.close();
}
