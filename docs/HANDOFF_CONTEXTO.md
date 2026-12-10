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
| Datos / textos del portfolio | `src/data/profileData.ts` |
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
- **Aviso no bloqueante**: `e2e/verify-browser.mjs` tiene un helper `enterWorld` sin usar (warning de oxlint).
- **Chunk JS grande**: el build avisa que supera 500 kB (hoy ~1.37 MB). Opcional: code-splitting con `import()`.
- **Etapa 004** (contenido final y navegación rápida): pendiente, no iniciar sin pedido explícito.

## 6. Cómo verificar que todo sigue bien

```powershell
cd <ruta-del-proyecto>
npm install
npx vitest run          # 103 tests esperados
npm run build           # debe compilar sin errores de TypeScript
node e2e/verify-interacciones.mjs   # 10/10 comprobaciones esperadas
```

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
