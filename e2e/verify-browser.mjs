/**
 * Verificación en navegador real (Microsoft Edge instalado) del build de producción.
 *
 * No levanta ningún servidor: intercepta las peticiones de http://app.local/
 * y las responde con los archivos de dist/. Requiere `npm run build` antes.
 *
 * Uso: npm run verify:browser
 */
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SHOTS = path.join(ROOT, 'docs', 'capturas');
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

/** Sirve dist/ desde la interceptación de rutas. `overrides` permite simular fallos (p. ej. 404). */
async function routeDist(page, overrides = {}) {
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'app.local') return route.abort();

    if (overrides[url.pathname]) {
      return route.fulfill(overrides[url.pathname]);
    }

    let rel = decodeURIComponent(url.pathname);
    if (rel === '/' || rel.endsWith('/')) rel += 'index.html';
    const file = path.join(DIST, rel);
    if (!file.startsWith(DIST) || !existsSync(file)) {
      return route.fulfill({ status: 404, body: 'not found' });
    }
    const body = await readFile(file);
    return route.fulfill({ status: 200, body, contentType: MIME[path.extname(file)] ?? 'application/octet-stream' });
  });
}

async function readPanel(page) {
  return page.$$eval('aside [class*="row"]', (rows) =>
    Object.fromEntries(rows.map((r) => [r.children[0].textContent.trim(), r.children[1].textContent.trim()])),
  );
}

async function waitFor(fn, timeoutMs, label) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const value = await fn();
    if (value) return value;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Tiempo agotado esperando: ${label}`);
}

/**
 * Espera a que el overlay de carga de Drei deje de cubrir la escena:
 * el elemento bajo el punto indicado debe ser el canvas o el joystick.
 */
async function waitForTouchable(page, selector, label) {
  await waitFor(
    () =>
      page.evaluate((sel) => {
        const target = document.querySelector(sel);
        if (!target) return false;
        const rect = target.getBoundingClientRect();
        const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        return Boolean(hit && (target === hit || target.contains(hit)));
      }, selector),
    15000,
    label,
  );
}

function parsePosition(text) {
  const [x, z] = text.split(',').map((v) => Number.parseFloat(v));
  return { x, z };
}

async function touchDispatch(cdp, type, points) {
  await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
}

/** La pantalla de inicio no muestra el panel de diagnóstico ni los controles: hay que entrar al mundo. */
async function enterWorld(page) {
  const playBtn = page.getByRole('button', { name: 'Jugar' });
  await playBtn.waitFor({ state: 'visible', timeout: 10000 });
  await playBtn.click();
}

const launchOptions = { channel: 'msedge', headless: true, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };

await mkdir(SHOTS, { recursive: true });
const browser = await chromium.launch(launchOptions);

try {
  // ---------- 1. PC: arranque, render, errores de consola ----------
  console.log('\n== PC (1280x720) ==');
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'es-AR' });
    const page = await ctx.newPage();
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    page.on('console', (m) => {
      if (m.type() === 'error') pageErrors.push(m.text());
    });
    await routeDist(page);
    await page.goto(ORIGIN);

    await page.waitForSelector('canvas', { timeout: 20000 });
    check('La escena WebGL (canvas) aparece', true);
    await enterWorld(page);
    await page.getByRole('button', { name: /Diagnóstico/ }).click(); // el panel arranca cerrado en PC

    await waitFor(async () => (await readPanel(page))['Modelo'] === 'ready', 30000, 'modelo cargado');
    let panel = await readPanel(page);
    check('El modelo GLB carga (estado "ready")', panel['Modelo'] === 'ready');
    check('Contexto WebGL disponible', String(panel['WebGL']).startsWith('WebGL'), panel['WebGL']);
    check('Renderer detectado', panel['Renderer'] && panel['Renderer'] !== 'pendiente', panel['Renderer']);
    check('Sin errores registrados al arrancar', (await page.textContent('aside')).includes('Sin errores registrados'));
    check('Animación inicial "idle"', panel['Animación'] === 'idle', panel['Animación']);
    check('Controles de teclado indicados en pantalla', (await page.textContent('body')).includes('WASD'));
    check('Controles táctiles ocultos en PC', (await page.locator('[aria-label="Joystick de desplazamiento"]').count()) === 0);

    await waitFor(
      () => page.evaluate(() => document.elementFromPoint(640, 360)?.tagName === 'CANVAS'),
      15000,
      'overlay de carga retirado (PC)',
    );
    await page.mouse.click(640, 360); // foco en la ventana
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SHOTS, '01-pc-inicio.png') });

    const start = parsePosition((await readPanel(page))['Posición']);

    // Adelante (W): en yaw 0 avanza en +Z.
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(1800);
    panel = await readPanel(page);
    const walk = panel['Animación'];
    const afterW = parsePosition(panel['Posición']);
    await page.keyboard.up('KeyW');
    check('W hace avanzar al avatar', afterW.z > start.z + 1, `z ${start.z.toFixed(2)} -> ${afterW.z.toFixed(2)}`);
    check('Caminar usa la animación "walk"', walk === 'walk', walk);

    // Correr (Shift + W).
    await page.waitForTimeout(600);
    const beforeRun = parsePosition((await readPanel(page))['Posición']);
    await page.keyboard.down('ShiftLeft');
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(1800);
    panel = await readPanel(page);
    const afterRun = parsePosition(panel['Posición']);
    const runClip = panel['Animación'];
    const runSpeed = Number.parseFloat(panel['Velocidad']);
    await page.screenshot({ path: path.join(SHOTS, '02-pc-correr.png') });
    await page.keyboard.up('KeyW');
    await page.keyboard.up('ShiftLeft');
    check('Shift + W corre más lejos que caminar', afterRun.z - beforeRun.z > 6, `${(afterRun.z - beforeRun.z).toFixed(2)} u en 1.8 s`);
    check('Correr usa la animación "run"', runClip === 'run', runClip);
    check('Velocidad de correr cerca de 6 u/s', runSpeed > 5 && runSpeed < 6.5, `${runSpeed} u/s`);

    // Strafe derecha (D): en yaw ~0 es -X.
    await page.waitForTimeout(1500);
    const beforeD = parsePosition((await readPanel(page))['Posición']);
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1200);
    const afterD = parsePosition((await readPanel(page))['Posición']);
    await page.keyboard.up('KeyD');
    check('D (strafe) se desplaza lateralmente', Math.abs(afterD.x - beforeD.x) > 0.8 || Math.abs(afterD.z - beforeD.z) > 0.8);

    // Vuelve a quieto.
    await page.waitForTimeout(2000);
    panel = await readPanel(page);
    check('Sin teclas el avatar vuelve a "idle"', panel['Animación'] === 'idle', panel['Animación']);
    check('Sin teclas la velocidad se reduce a casi cero', Number.parseFloat(panel['Velocidad']) < 0.05, panel['Velocidad']);

    // Rendimiento (solo referencia: renderizado por software en headless).
    check('FPS medidos (referencia, render por software)', Number.parseFloat(panel['FPS']) > 0, `${panel['FPS']} FPS, ${panel['Draw calls']} draw calls, ${panel['Triángulos']} triángulos`);
    panel = await readPanel(page);
    console.log(`     Dato: ${JSON.stringify({ FPS: panel['FPS'], 'Frame (ms)': panel['Frame (ms)'], 'Pixel ratio': panel['Pixel ratio'], Buffer: panel['Buffer'], 'Draw calls': panel['Draw calls'], Triángulos: panel['Triángulos'] })}`);
    await page.screenshot({ path: path.join(SHOTS, '03-pc-quieto.png') });

    const relevant = pageErrors.filter((e) => !/favicon/i.test(e));
    check('Sin errores de consola en la página', relevant.length === 0, relevant.slice(0, 3).join(' | '));
    await ctx.close();
  }

  // ---------- 2. Modelo no disponible: fallback de emergencia ----------
  console.log('\n== Modelo GLB inexistente (404) ==');
  {
    const ctx = await browser.newContext({ viewport: { width: 1000, height: 640 }, locale: 'es-AR' });
    const page = await ctx.newPage();
    await routeDist(page, {
      '/models/character.glb': { status: 404, contentType: 'text/plain', body: 'not found' },
    });
    await page.goto(ORIGIN);
    await enterWorld(page);
    await page.getByRole('button', { name: /Diagnóstico/ }).click();
    await waitFor(async () => (await readPanel(page))['Modelo'] === 'fallback', 30000, 'fallback de modelo');
    const text = await page.textContent('aside');
    check('Si el GLB falla, el estado pasa a "fallback"', true);
    check('El error de carga aparece en el panel de errores', text.includes('No se pudo cargar el modelo'));
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SHOTS, '04-modelo-fallback.png') });
    await ctx.close();
  }

  // ---------- 3. Sin WebGL: alternativa convencional ----------
  console.log('\n== Sin WebGL ==');
  {
    const noGl = await chromium.launch({
      ...launchOptions,
      args: [...launchOptions.args, '--disable-webgl', '--disable-webgl2', '--disable-3d-apis'],
    });
    const ctx = await noGl.newContext({ viewport: { width: 1000, height: 700 }, locale: 'es-AR' });
    const page = await ctx.newPage();
    await routeDist(page);
    await page.goto(ORIGIN);
    await page.waitForSelector('nav[aria-label="Navegación alternativa"]', { timeout: 20000 });
    const body = await page.textContent('body');
    check('Sin WebGL se muestra la navegación alternativa', body.includes('no pudo iniciar la experiencia 3D'));
    check('No se monta el canvas 3D', (await page.locator('canvas').count()) === 0);
    await page.screenshot({ path: path.join(SHOTS, '05-sin-webgl.png') });
    await ctx.close();
    await noGl.close();
  }

  // ---------- 4. Móvil: detección táctil, joystick, botón correr, rotación ----------
  console.log('\n== Móvil táctil (390x844, hasTouch) ==');
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
      locale: 'es-AR',
    });
    const page = await ctx.newPage();
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(String(e)));
    await routeDist(page);
    await page.goto(ORIGIN);
    await enterWorld(page);
    const joystick = page.getByRole('application', { name: 'Joystick de desplazamiento' });
    const runBtn = page.getByRole('button', { name: 'Correr' });
    await page.waitForSelector('[aria-label="Joystick de desplazamiento"]', { timeout: 20000 });
    check('Se detecta uso táctil y aparece el joystick', (await joystick.count()) === 1);
    check('Aparece el botón de correr', (await runBtn.count()) === 1);
    check('En táctil no se muestra la ayuda de teclado', !(await page.textContent('body')).includes('WASD'));
    check('En táctil el panel de diagnóstico arranca colapsado', !(await page.textContent('aside')).includes('Rendimiento'));

    // Abrir el panel para leer métricas (Playwright espera a que el botón sea tocable).
    await page.getByRole('button', { name: /Diagnóstico/ }).click();
    await waitFor(async () => (await readPanel(page))['Modelo'] === 'ready', 30000, 'modelo cargado (móvil)');
    await waitForTouchable(page, '[aria-label="Joystick de desplazamiento"]', 'overlay de carga retirado (móvil)');
    await page.waitForTimeout(500);
    let panel = await readPanel(page);
    const panelBox = await page.locator('aside').boundingBox();
    check('El panel abierto no tapa el joystick', panelBox.y + panelBox.height < (await joystick.boundingBox()).y, `panel termina en y=${Math.round(panelBox.y + panelBox.height)}px`);
    check('Panel: "Táctil (heurística)" = sí', panel['Táctil (heurística)'] === 'sí', panel['Táctil (heurística)']);
    check('Panel: orientación inicial vertical', panel['Orientación'] === 'vertical', panel['Orientación']);

    // El overlay de carga cubre los controles unos instantes tras "ready": esperar a que se retire.
    await waitForTouchable(page, '[aria-label="Joystick de desplazamiento"]', 'overlay de carga retirado');
    const jBox = await joystick.boundingBox();
    const rBox = await runBtn.boundingBox();
    const jc = { x: jBox.x + jBox.width / 2, y: jBox.y + jBox.height / 2 };
    const rc = { x: rBox.x + rBox.width / 2, y: rBox.y + rBox.height / 2 };
    const cdp = await ctx.newCDPSession(page);

    // Joystick: arrastrar arriba-derecha (adelante + derecha).
    const startPos = parsePosition((await readPanel(page))['Posición']);
    await touchDispatch(cdp, 'touchStart', [{ x: jc.x, y: jc.y, id: 1 }]);
    for (let i = 1; i <= 10; i++) {
      await touchDispatch(cdp, 'touchMove', [{ x: jc.x + (i * 4), y: jc.y - (i * 4), id: 1 }]);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(1200);
    panel = await readPanel(page);
    console.log(`     Diagnóstico joystick: FPS=${panel['FPS']} knob="${await page.$eval('[aria-label="Joystick de desplazamiento"] > div', (k) => k.getAttribute('style'))}" modo=${panel['Modo de entrada']} clip=${panel['Animación']} pos=${panel['Posición']}`);
    const joyPos = parsePosition(panel['Posición']);
    check('El joystick mueve al avatar', Math.hypot(joyPos.x - startPos.x, joyPos.z - startPos.z) > 0.8, `${startPos.x.toFixed(2)},${startPos.z.toFixed(2)} -> ${joyPos.x.toFixed(2)},${joyPos.z.toFixed(2)}`);
    check('El modo de entrada pasa a "touch"', panel['Modo de entrada'] === 'touch', panel['Modo de entrada']);
    check('Con el joystick desplazado se usa la animación "walk"', panel['Animación'] === 'walk', panel['Animación']);
    await page.screenshot({ path: path.join(SHOTS, '06-movil-joystick.png') });
    await touchDispatch(cdp, 'touchEnd', []);
    await page.waitForTimeout(1200);
    check('Al soltar el joystick el avatar se detiene', (await readPanel(page))['Animación'] === 'idle');

    // Botón correr mientras el joystick sigue empujado.
    await touchDispatch(cdp, 'touchStart', [{ x: jc.x + 40, y: jc.y - 40, id: 1 }]);
    await touchDispatch(cdp, 'touchStart', [{ x: rc.x, y: rc.y, id: 2 }]);
    await page.waitForTimeout(1200);
    panel = await readPanel(page);
    check('Botón de correr mantenido activa "run"', panel['Animación'] === 'run', panel['Animación']);
    await touchDispatch(cdp, 'touchEnd', []);
    await page.waitForTimeout(800);

    // Rotación de pantalla: horizontal.
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(1200);
    panel = await readPanel(page);
    check('Al rotar a horizontal se actualiza la orientación', panel['Orientación'] === 'horizontal', panel['Orientación']);
    check('La vista CSS se adapta a la nueva resolución', panel['Vista CSS'] === '844x390', panel['Vista CSS']);
    check('El joystick sigue visible tras rotar', (await joystick.count()) === 1);
    await page.screenshot({ path: path.join(SHOTS, '07-movil-horizontal.png') });

    // Volver a vertical.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(1000);
    panel = await readPanel(page);
    check('Al volver a vertical se restaura la orientación', panel['Orientación'] === 'vertical' && panel['Vista CSS'] === '390x844', `${panel['Orientación']} ${panel['Vista CSS']}`);

    check('Sin errores de página en móvil', pageErrors.length === 0, pageErrors.slice(0, 2).join(' | '));
    await ctx.close();
  }
} catch (error) {
  check('La verificación completó sin excepciones', false, error instanceof Error ? error.message : String(error));
} finally {
  await browser.close();
}

const failed = results.filter((r) => !r.ok);
console.log(`\nResultado: ${results.length - failed.length}/${results.length} comprobaciones correctas`);
process.exit(failed.length > 0 ? 1 : 0);
