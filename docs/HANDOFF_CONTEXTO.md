# Handoff: Portfolio World (Juan Croppi)

> Documento para retomar el proyecto desde otra PC con una IA nueva.
> Leer completo antes de tocar código.

## 1. Qué es el proyecto

Portfolio personal interactivo en 3D Low Poly para **Juan Ignacio Croppi**, con una vista clásica "Pro" como alternativa.

- Stack: React 19, TypeScript, Vite 8, Three.js, React Three Fiber, Drei, Zustand.
- Repo: `https://github.com/juancroppi/portfolio3d.git` (rama `main`, desplegado en Vercel).
- Carpeta local (PC original): `C:\Users\juanc\OneDrive\Documents\portfolio`.

## 2. Reglas de trabajo acordadas con el usuario

- **Mantener este documento actualizado.** Cada cambio relevante (feature, fix, decisión de diseño, dato nuevo, pendiente resuelto) se registra en la sección 8 "Registro de cambios" y, si corresponde, en el estado de la sección 3 o en los pendientes de la sección 5.
- **No hacer `git commit` ni `git push` sin autorización explícita.**
- **No avanzar a "Etapa 004"** sin que lo pida.
- **No afirmar que el móvil funciona en dispositivos reales.** Solo se probó con emulación táctil en Edge.
- Mantener el estilo **Low Poly** (pocos polígonos, `flatShading`, colores planos).
- Cuidar el rendimiento: priorizar `InstancedMesh`, evitar sombras extra, evitar re-renders de React en loops.
- Hablarle en español rioplatense (voseo) y de forma directa.

## 3. Estado actual (resumen)

### Etapas completadas
- **Etapa 001**: motor 3D, movimiento, cámara, colisiones, animaciones, controles táctiles, panel de diagnóstico.
- **Etapa 002**: mundo de 100×100 con 5 sectores (Pradera central, Bosque, Lago y arroyo, Montañas, Mirador) y 29 modelos CC0 de Kenney Nature Kit.
- **Etapa 002.1**: personaje KayKit `Rogue_Hooded.glb` (CC0), nenúfares en el lago, faroles en el mirador.
- **Etapa 003**: sistema de interacción con 7 objetos (carteles/objetos), proximidad, tecla `E` / botón "Abrir" en móvil y ventana HTML de contenido.
- **Menú inicial** (`WelcomeScreen`): Jugar, Ver detalle técnico, Personalizar, Ajustes.
- **Vista técnica "Pro"** (`TechnicalPortfolioView`): tema oscuro, tipeo animado, fuente monoespaciada, datos reales del CV.
- **Idioma ES / EN** (2026-12-11):
  - Botón flotante `ES`/`EN` (`src/ui/LanguageButton.tsx`) al lado del botón de rendimiento en el HUD (`right: 100px`) y en la esquina superior derecha del menú inicial (`right: 12px`); selector `LanguageSwitch` en la barra de la vista Pro y en la pantalla sin WebGL. Quitado del menú de Ajustes.
  - Idioma por defecto: si el navegador empieza con `es` → español; en cualquier otro caso → inglés. Después queda guardado en `localStorage` (`portfolio-world.language`).
  - Todo el sistema cambia con el selector: UI, carteles 3D, globos de los gatitos, errores, vista Pro, panel de diagnóstico, textos de carga y metadatos (`document.title`, `description`, `og:*`, `twitter:*`, `html lang`).
  - Diccionario tipado en `src/i18n/messages.ts`: `ES` define las claves (`MessageKey`) y `EN: Record<MessageKey, string>` obliga a traducir cada una (si falta una clave, no compila). Uso: `useI18n()` en componentes y `translateNow()` en código no-React (stores, logs de error).
  - Contenido del CV bilingüe: `src/data/profileData.es.ts` (`PROFILE_ES`) y `src/data/profileData.en.ts` (`PROFILE_EN`), con la misma estructura (`PortfolioContent`). Datos compartidos (nombre, contacto, links) en `src/data/profileShared.ts`. `src/data/profileData.ts` es el punto de entrada (`usePortfolioContent()`, `getObjectText()`).
  - **SEO**: `index.html` trae metadatos estáticos (title, description, keywords, canonical, Open Graph, Twitter Card, JSON-LD `Person`, `<noscript>` con nombre, rol y contacto) para crawlers que no ejecutan JS. `useDocumentMeta()` actualiza esos tags al cambiar de idioma. Incluye `public/robots.txt`, `public/sitemap.xml` y la imagen `public/og-image.png` (1200×630, generada con `e2e/capturar-og.mjs`).
  - En la vista Pro, el nombre y la bio completos están en el DOM (texto oculto visualmente con `src/shared/visuallyHidden.module.css`) para indexación; el tipeo animado es solo visual (`aria-hidden`).

### Cambios recientes (ya commiteados según `git log`)
- Textos y datos centralizados en **`src/data/profileData.ts`** (constantes de perfil, experiencia, proyectos, educación, stack, contacto y paneles 3D).
- Carteles 3D (`src/interactions/interactionContent.ts`) leen desde `profileData.ts`.
- **Gatitos** `Chuky` (gris con panza blanca) y `Maizy` (blanca con manchas marrones) en `src/world/Cats.tsx`. Globos de diálogo al acercarse, cambian cada 5.5 s, 10 frases.
- **Cielo y aves** en `src/world/SkyLife.tsx` (nubes y aves con `InstancedMesh`, 3 draw calls). Cielo `Sky` en `src/world/SceneLighting.tsx`.
- **Personalización del personaje**:
  - `src/state/characterStore.ts`: estado con Zustand, persistido en `localStorage` con clave `portfolio-world.character.v2`. Campos: `capeColor`, `outfitTint` (`'original'` o hex), `showCape`.
  - `src/character/outfitRecolor.ts`: recolorea solo los píxeles verdes de la textura (capucha y túnica) en espacio sRGB. Rostro, piel y cuero quedan intactos.
  - `src/character/Avatar.tsx`: aplica capa y traje al personaje real del mundo. `__origMap` se guarda en el **material**, no en la malla, porque varias mallas comparten material.
  - `src/ui/CharacterPreviewWidget.tsx`: vista previa 3D en vivo del mismo `character.glb` con animación Idle, en la esquina inferior izquierda del menú.
  - `src/ui/WelcomeScreen.tsx` y `.module.css`: panel "Personalizar" con 10 colores de capa, 10 colores de traje (incluye "Verde original") y checkbox "Visible". La vista previa crece en altura al abrir el panel.
- **Modo escritorio**:
  - `src/ui/ControlsHint.tsx`: aviso intermitente "Clic para controlar la cámara con el mouse" y "Presioná ESC para liberar el cursor". Se oculta en táctil con media query y con `touchCapable`.
  - Botones de Diagnóstico (icono de pulso) y Ajustes (engranaje) en la esquina superior derecha.
- **Móvil**: al tocar "Jugar" en dispositivos táctiles se intenta `requestFullscreen()` (Android/Chrome). El menú usa `100dvh` y un modo compacto para horizontal (`max-height: 500px`).

## 4. Archivos clave

| Área | Archivo |
|---|---|
| Datos / textos del portfolio | `src/data/profileData.ts` (hub), `profileData.es.ts`, `profileData.en.ts`, `profileShared.ts`, `profileTypes.ts` |
| Idioma (ES / EN) | `src/i18n/messages.ts` (diccionario tipado), `languageStore.ts`, `useI18n.ts`, `useDocumentMeta.ts`, `i18n.test.ts` |
| Selector de idioma | `src/ui/LanguageSwitch.tsx` + `.module.css` |
| SEO y metadatos | `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/og-image.png`, `e2e/capturar-og.mjs` |
| Vista Pro | `src/ui/TechnicalPortfolioView.tsx` + `.module.css` |
| Carteles 3D | `src/interactions/interactionContent.ts`, `interactionRegistry.ts` |
| Menú inicial | `src/ui/WelcomeScreen.tsx` + `.module.css` |
| Vista previa del personaje | `src/ui/CharacterPreviewWidget.tsx` |
| Personaje en el mundo | `src/character/Avatar.tsx`, `src/character/outfitRecolor.ts` |
| Estado de personalización | `src/state/characterStore.ts` |
| Gatitos | `src/world/Cats.tsx` |
| Cielo, nubes y aves | `src/world/SceneLighting.tsx`, `src/world/SkyLife.tsx` |
| Mundo | `src/world/World.tsx` y módulos de `src/world/` |
| Aviso de controles | `src/ui/ControlsHint.tsx` |
| Botones superiores | `src/ui/SettingsMenu.tsx`, `src/diagnostics/DiagnosticsPanel.tsx` |
| Licencias de assets | `ASSETS_LICENSES.md` |

## 5. Pendientes y puntos abiertos

- **Mobile en dispositivo real**: no probado. Solo emulación en Edge.
- **Fullscreen en iOS**: Safari no soporta Fullscreen API en páginas web. Queda como está (falla silenciosamente).
- **Cara del personaje**: no se puede cambiar (el modelo tiene el rostro en la textura). Solo se cambian colores de ropa y capa.
- **Personalización**: solo colores. Quedó fuera de alcance: cambiar prendas, cambiar cara o cambiar de personaje (KayKit Adventurers).
- **Etapa 004** (contenido final y navegación rápida): pendiente, no iniciar sin pedido explícito.
- **Dominio de producción**: `index.html` (canonical, `og:url`, `og:image`, `twitter:image`), `public/robots.txt` (línea `Sitemap:`) y `public/sitemap.xml` usan el placeholder `https://portfolio3d.vercel.app/`. Confirmar el dominio real y reemplazarlo en los tres archivos.
- **Datos reales del CV**: cualquier cambio de experiencia, proyectos, educación o stack debe reflejarse en **ambos** `profileData.es.ts` y `profileData.en.ts`. Los tests de paridad (`src/i18n/i18n.test.ts`) fallan si las estructuras no coinciden.
- **Revisión de la traducción EN**: `profileData.en.ts` y `messages.ts` (`EN`) fueron escritos sin revisión nativa. Conviene una lectura antes de publicar.
- **Tamaño del bundle**: el chunk principal subió a ~136 kB (gzip ~42 kB) porque el contenido de ambos idiomas se incluye estático. Si hace falta, se puede cargar el idioma no activo con lazy import.
- **Lint**: 1 advertencia `react(set-state-in-effect)` en `src/ui/TechnicalPortfolioView.tsx` (efecto de tipeo). No es error; no se tocó.

## 6. Cómo verificar que todo sigue bien

```powershell
cd <ruta-del-proyecto>
npm install
npx vitest run          # 111 tests esperados
npm run build           # debe compilar sin errores de TypeScript
npm run lint            # 0 errores (1 advertencia conocida en TechnicalPortfolioView)
node e2e/verify-interacciones.mjs   # 11/11 comprobaciones esperadas (incluye cambio a English y vuelta a Español)
node e2e/verify-browser.mjs         # 39/39 comprobaciones esperadas (PC, modelo 404, sin WebGL, móvil)
```

Los scripts E2E usan `locale: 'es-AR'` en cada contexto del navegador. Sin eso, Playwright arranca en inglés y los textos no coinciden.

Capturas de referencia en `docs/capturas/interacciones-003/`.

## 7. Cómo retomar con la IA

Pegar en el chat nuevo:

> Leé `docs/HANDOFF_CONTEXTO.md` completo y seguí sus reglas. Después revisá `git status` y `git log -5` para ver el estado actual antes de cambiar nada.

## 8. Registro de cambios

Formato: `YYYY-MM-DD` · tipo (feature / fix / ajuste / dato / doc) · descripción · archivos principales.

- 2026-12-10 · doc · Creación del documento de handoff. · `docs/HANDOFF_CONTEXTO.md`
- 2026-12-10 · dato · Textos y datos centralizados en un único archivo con comentarios por sección. · `src/data/profileData.ts`
- 2026-12-10 · feature · Gatitos Chuky y Maizy con globos de diálogo al acercarse (cambio cada 5.5 s, 10 frases). · `src/world/Cats.tsx`
- 2026-12-10 · feature · Personalización del personaje (capa, traje, visibilidad) con vista previa en vivo del modelo real. · `src/state/characterStore.ts`, `src/character/outfitRecolor.ts`, `src/character/Avatar.tsx`, `src/ui/CharacterPreviewWidget.tsx`, `src/ui/WelcomeScreen.tsx`
- 2026-12-10 · fix · Color del traje y de la capucha se recolorean juntos; el rostro queda intacto. · `src/character/outfitRecolor.ts`
- 2026-12-10 · fix · Colores del traje fieles al swatch (corrección de espacio de color sRGB). · `src/character/outfitRecolor.ts`
- 2026-12-10 · fix · Al volver a elegir "Verde original" se restaura la textura real (material compartido). · `src/character/Avatar.tsx`, `src/ui/CharacterPreviewWidget.tsx`
- 2026-12-10 · ajuste · Vista previa se expande en altura al abrir "Personalizar". · `src/ui/WelcomeScreen.module.css`
- 2026-12-11 · ajuste · Code-splitting del bundle JS (`react-vendor`, `three-vendor`, `r3f-drei`, lazy load de `TechnicalPortfolioView`, chunk principal bajó de ~1.37 MB a ~99 kB) y limpieza del helper `enterWorld` sin usar. · `vite.config.ts`, `src/App.tsx`, `e2e/verify-browser.mjs`
- 2026-12-11 · feature · Ajustes de calidad gráfica (`Baja` / `Alta`, persistido en `localStorage`, por defecto `Alta` en PC y `Baja` en móvil) controlando DPR y sombras en tiempo real desde Ajustes (menú inicial y en juego). · `src/state/settingsStore.ts`, `src/game/GameCanvas.tsx`, `src/ui/SettingsMenu.tsx`, `src/ui/WelcomeScreen.tsx`
- 2026-12-11 · feature · Recorrido guiado intuitivo en el mundo 3D: orden natural de los 7 puntos, seguimiento de visitados, píldora HUD con brújula en vivo (`TourCompass`), diferenciación visual en marcadores 3D (próximo / pendiente / visitado) y poste indicador Low Poly en el cruce central (`TourSignpost`). · `src/interactions/interactionRegistry.ts`, `src/state/interactionStore.ts`, `src/interactions/InteractiveObject.tsx`, `src/ui/TourCompass.tsx`, `src/world/TourSignpost.tsx`
- 2026-12-11 · ajuste · Piedras de sendero movidas a los bordes exteriores del camino (más espaciadas) y mesa de Computadora portátil reubicada a `(14, 12)` para dejar solo el Cartel de bienvenida en el inicio. · `src/world/Paths.tsx`, `src/interactions/interactionRegistry.ts`, `e2e/verify-interacciones.mjs`
- 2026-12-11 · ajuste · Cartel de bienvenida centrado al frente del spawn `(0, 4.5)`, Computadora portátil movida a tierra firme `(18, 18)` lejos del puente y poste indicador `TourSignpost` corrido al costado del camino `(-3.2, 8.6)`. · `src/interactions/interactionRegistry.ts`, `src/world/TourSignpost.tsx`, `e2e/verify-interacciones.mjs`
- 2026-12-11 · ajuste · Cartel de bienvenida movido al costado del camino `(2.0, 4.5)` (personaje spawnea en el camino al frente) y Computadora portátil movida al bosquecito detrás del lago `(38, -29)` junto al sendero perimetral. · `src/interactions/interactionRegistry.ts`, `src/data/profileData.ts`
- 2026-12-11 · feature · Aviso intermitente con icono "Girá el teléfono a horizontal" visible únicamente en móvil en orientación vertical dentro del mundo 3D, y patrón atigrado para el gato Chuky. · `src/ui/ControlsHint.tsx`, `src/ui/ControlsHint.module.css`, `src/world/Cats.tsx`
- 2026-12-11 · ajuste · Aviso contextual de interacción en móvil horizontal bajado a `bottom: 24px` para no quedar en el medio de la pantalla. · `src/ui/InteractionPrompt.module.css`
- 2026-12-11 · feature · Música ambiental de exploración en bucle infinito (Web Audio API, 0 archivos externos, acordes cálidos + melodía suave, volumen por defecto 25% configurable desde Ajustes y persistido en `localStorage`). · `src/audio/ambientMusic.ts`, `src/state/settingsStore.ts`, `src/ui/SettingsMenu.tsx`, `src/ui/WelcomeScreen.tsx`, `src/App.tsx`
- 2026-12-11 · feature · Favicon SVG Low Poly propio (`public/favicon.svg`, montañas + pino + sol dorado) y portada `public/og-image.png` (1200×630) recapturada con el menú inicial actualizado. · `public/favicon.svg`, `public/og-image.png`
- 2026-12-11 · ajuste · Botón "Ver detalle técnico" renombrado a "Portfolio profesional" ("Professional portfolio" en EN) y corregido el scroll de los enlaces de navegación en la vista Pro con `scroll-margin-top: 76px` y `scroll-behavior: smooth` para que no queden tapados por la barra sticky. · `src/i18n/messages.ts`, `src/ui/TechnicalPortfolioView.module.css`, `e2e/verify-interacciones.mjs`
- 2026-12-11 · ajuste · Despejada la vista panorámica frente al Mirador (`x` entre `-11` y `4`, `z` entre `20` y `33`) para que no aparezcan árboles tapando la cámara panorámica. · `src/world/worldLayout.ts`
- 2026-12-11 · ajuste · Intercambiadas las ubicaciones de la Laptop de Proyectos (ahora en Montañas `28, 24`) y el Pizarrón de Arquitectura (ahora en Lago `38, -29`), manteniendo el mismo orden de recorrido para que Arquitectura quede al lado de Contacto. · `src/interactions/interactionRegistry.ts`
- 2026-12-11 · feature · Pantalla de carga propia (`LoadingScreen`) con estética de Portfolio World, barra de progreso y fade-out automático al terminar (reemplaza al `Loader` genérico de Drei). · `src/ui/LoadingScreen.tsx`, `src/ui/LoadingScreen.module.css`, `src/App.tsx`
- 2026-12-11 · feature · Descarga directa de CV real (`public/cv.pdf`, texto "Descargar CV" / "Download CV") y acciones de contacto directo (copiar email con feedback, WhatsApp, LinkedIn, GitHub, mailto) en la vista Pro y en el modal 3D del Teléfono del muelle (`content-contact`). · `src/ui/TechnicalPortfolioView.tsx`, `src/ui/ContentModal.tsx`, `src/data/profileShared.ts`, `src/i18n/messages.ts`
- 2026-12-11 · ajuste · Selector de idioma quitado de Ajustes (menú inicial y en juego) y movido a botón flotante propio `ES`/`EN` (`LanguageButton`) al lado del botón de rendimiento en el HUD y arriba a la derecha en la pantalla de inicio. · `src/ui/LanguageButton.tsx`, `src/ui/LanguageButton.module.css`, `src/ui/SettingsMenu.tsx`, `src/ui/WelcomeScreen.tsx`, `src/App.tsx`, `e2e/verify-interacciones.mjs`
- 2026-12-11 · feature · Idioma ES / EN con selector en Ajustes, menú inicial, vista Pro, navegación alternativa y panel de diagnóstico. Idioma por defecto según el navegador (`es*` → Español, resto → English), persistido en `localStorage`. Diccionario tipado con paridad obligatoria y CV bilingüe. · `src/i18n/*`, `src/data/profileData*.ts`, `src/ui/LanguageSwitch.tsx`, `src/ui/WelcomeScreen.tsx`, `src/ui/SettingsMenu.tsx`, `src/ui/TechnicalPortfolioView.tsx`, `src/interactions/*`, `src/world/Cats.tsx`, `src/App.tsx`
- 2026-12-11 · feature · SEO y metadatos: `index.html` con title, description, keywords, canonical, Open Graph, Twitter Card, JSON-LD `Person` y `<noscript>`; `useDocumentMeta()` actualiza los tags al cambiar de idioma; `robots.txt`, `sitemap.xml` y `og-image.png` (1200×630, capturada con `e2e/capturar-og.mjs`). Nombre y bio completos en el DOM de la vista Pro para indexación. · `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/og-image.png`, `e2e/capturar-og.mjs`, `src/i18n/useDocumentMeta.ts`, `src/shared/visuallyHidden.module.css`
- 2026-12-11 · fix · Panel de diagnóstico: se restauró la fila "Triángulos" que se había perdido al reescribir el componente. · `src/diagnostics/DiagnosticsPanel.tsx`
- 2026-12-11 · doc · E2E `verify-browser.mjs` actualizado: entra al mundo con "Jugar" (helper `enterWorld` restaurado, ya no está sin uso), abre el panel de diagnóstico en PC (arranca cerrado) y espera etiquetas de orientación en español ("vertical"/"horizontal"). Resultado 39/39. · `e2e/verify-browser.mjs`
- 2026-12-11 · doc · E2E `verify-interacciones.mjs` con `locale: 'es-AR'` y chequeo de cambio de idioma a English y vuelta. Resultado 11/11. · `e2e/verify-interacciones.mjs`, `e2e/capturas-mundo.mjs`, `e2e/capturas-orientacion.mjs`
- 2026-12-11 · feature · Calidad gráfica `Media` agregada (`Baja` / `Media` / `Alta`): mantiene sombras con `dpr` intermedio (`[0.9, 1.2]` en PC, `[0.9, 1.1]` en móvil) y mapa de sombras `256×256` (Alta mantiene `1024×1024`). Pasa a ser el valor por defecto en PC. · `src/state/settingsStore.ts`, `src/game/GameCanvas.tsx`, `src/world/SceneLighting.tsx`, `src/ui/SettingsMenu.tsx`, `src/ui/WelcomeScreen.tsx`
- 2026-12-12 · fix · Música ambiental sin huecos largos de silencio: melodía casi continua (máximo un `null` aislado) y pads con overlap más largo entre acordes. · `src/audio/ambientMusic.ts`
- 2026-12-12 · fix · Al cerrar un cartel, si el usuario tenía Pointer Lock (cámara con mouse), se vuelve a capturar el cursor automáticamente. · `src/state/interactionStore.ts`
