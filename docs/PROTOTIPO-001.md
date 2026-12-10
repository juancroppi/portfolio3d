# Prototipo técnico 001: Portfolio World

Base técnica del motor 3D. **No** incluye el portfolio ni el mundo definitivo, según la tarea 001.

## 1. Qué se implementó

- **Proyecto**: React 19 + TypeScript + Vite, con Three.js, React Three Fiber, Drei y Zustand.
- **Escenario de prueba**: terreno low poly de 70 × 70 unidades con una elevación suave, árboles y rocas
  instanciados (`InstancedMesh`), cielo (`Sky` de Drei), niebla e iluminación ambiental con hemisferio + direccional, sin sombras.
- **Personaje**: GLB con clips `Idle`, `Walk` y `Run`, crossfade de 0.25 s y sincronización de fase entre walk y run.
  Si el GLB no carga, aparece un avatar de emergencia y el error queda registrado en el panel.
- **Movimiento**: WASD y flechas, Shift para correr, aceleración y desaceleración suaves, rotación progresiva
  hacia la dirección de la velocidad, movimiento relativo a la cámara, integración con delta time (límite de 0.1 s por paso).
- **Colisiones**: círculos en XZ contra troncos y rocas, con deslizamiento por la superficie y límite del mundo.
  El avatar se apoya en la altura del terreno en cada cuadro, así que no atraviesa el suelo.
- **Cámara**: tercera persona con seguimiento amortiguado, distancia y altura configurables (distinta en táctil),
  seguimiento suave detrás del avatar (con el marco congelado al retroceder, ver Decisiones),
  acercamiento si un obstáculo queda entre cámara y avatar,
  y mayor distancia en pantallas verticales.
- **Táctil**: joystick virtual y botón Correr con Pointer Events, `touch-action: none`, captura del puntero,
  zona muerta. Se muestra si el dispositivo parece táctil o si el usuario ya tocó la pantalla.
- **Diagnóstico**: panel con FPS, tiempo de frame, pixel ratio, buffer, vista CSS, draw calls, triángulos,
  WebGL y renderer, orientación, datos del dispositivo, modo de entrada, estado del modelo, posición y errores.
  Se actualiza 2 veces por segundo, no por cuadro.
- **Robustez**: sin WebGL se muestra una navegación alternativa (placeholder) y no se monta el canvas.
  Errores de render, de carga, de ventana, promesas sin capturar y pérdida de contexto WebGL quedan en el panel.
  Al perder el foco o rotar la pantalla se sueltan las entradas para no dejar movimientos "atascados".

## 2. Dependencias

Dependencias de ejecución:

| Paquete | Versión | Motivo |
|---|---|---|
| `react`, `react-dom` | ^19.3.1 | UI (de la plantilla de Vite) |
| `three` | ^0.187.0 | Motor 3D |
| `@react-three/fiber` | ^9.8.2 | Integración de Three.js con React |
| `@react-three/drei` | ^10.7.9 | Helpers: `useGLTF`, `useAnimations`, `Sky`, `AdaptiveDpr`, `Loader` |
| `zustand` | ^5.1.0 | Estado global (entrada, diagnóstico) |

Dependencias de desarrollo:

| Paquete | Motivo |
|---|---|
| `vite`, `@vitejs/plugin-react`, `typescript`, `@types/*` | Build y tipos (de la plantilla) |
| `oxlint` | Lint (de la plantilla) |
| `vitest` | Pruebas unitarias de la lógica sin renderizar |
| `playwright-core` | Verificación en el navegador real. Usa Edge instalado, no descarga navegadores |

## 3. Cómo ejecutar

Requisitos: Node.js reciente (el desarrollo y las pruebas se hicieron con Node 26 y npm 11). Para `verify:browser`, Microsoft Edge instalado.

```bash
npm install
npm run dev            # desarrollo
npm run test           # pruebas unitarias (Vitest)
npm run typecheck      # TypeScript estricto
npm run lint           # oxlint
npm run build          # build estático en dist/
npm run verify:browser # build + pruebas en Microsoft Edge (requiere Edge instalado)
```

El build usa `base: './'`, así que `dist/` puede alojarse en la raíz o en una subcarpeta de un hosting estático.

## 4. Estructura

```
src/
  config/gameConfig.ts        Todos los ajustes (movimiento, cámara, render, personaje, joystick)
  controller/                 Lógica pura de movimiento y colisiones + PlayerController (useFrame)
  camera/                     Matemática pura de cámara + FollowCamera
  character/                  Avatar GLB, avatar de emergencia, selector de animación, runtime
  world/                      Altura del terreno, disposición de obstáculos, terreno, árboles, rocas, cielo
  input/                      Mapeo de teclado, joystick y combinación de entradas (puro)
  device/                     Detección de dispositivo y WebGL
  diagnostics/                Probe dentro de la escena + panel HTML
  state/                      Stores Zustand de entrada y diagnóstico
  hooks/                      Listeners globales (teclado, foco, orientación, errores)
  game/GameCanvas.tsx         Composición de la escena
  ui/                         Joystick, botón Correr, ayuda, fallback sin WebGL
  shared/                     Ángulos, aleatoriedad determinista, ErrorBoundary
e2e/verify-browser.mjs        Verificación en navegador real
docs/                         Esta documentación y capturas de la verificación
```

### Decisiones técnicas

- **Estado de alta frecuencia fuera de Zustand.** La posición y la orientación del jugador cambian en cada cuadro,
  así que viven en un objeto mutable (`PlayerRuntime`) que se pasa como prop. Guardarlo en el store renderizaría
  React a 60 Hz. Zustand guarda solo la entrada (cambia con eventos) y el diagnóstico (2 Hz).
- **Un solo escritor del estado del jugador.** `stepPlayer` (`controller/playerStep.ts`) es una función pura que
  calcula posición, altura, orientación del avatar, orientación de la cámara y animación en un paso. `PlayerController`
  la aplica sobre el runtime, y la cámara solo lee el resultado. Así la cámara nunca escribe el yaw que después usa el
  controlador.
- **Orden de `useFrame`.** `PlayerController` se monta antes que el avatar y la cámara en `GameCanvas`,
  así los dos leen el estado del cuadro actual.
- **Cámara y S.** La cámara se acerca a la orientación del avatar (`followCameraYaw`). Si la cámara siguiera al
  avatar mientras se retrocede, S provocaría una oscilación: S gira el avatar, el avatar mueve la cámara y la cámara
  cambia el sentido de S. Por eso, mientras S domina la entrada (`controller/movementFrame.ts`), la cámara **no se mueve**.
  El avatar gira hacia la cámara y camina hacia ella. Al soltar S, la cámara da la vuelta hasta quedar detrás del avatar.
  Esta es la opción elegida por el usuario (ver sección 7).
- **Orientación del modelo.** `Soldier.glb` mira hacia -Z, así que `CHARACTER_CONFIG.yawOffset` vale `Math.PI`.
  Con eso el personaje mira hacia donde camina, y con W se ve su espalda desde la cámara.
- **Independencia de la tasa de refresco.** Todas las respuestas son exponenciales (`1 - exp(-rate * dt)`) y la
  posición usa integración trapezoidal. `dt` se limita a 0.1 s para evitar saltos tras pausas.
- **Colisiones con círculos, no con Rapier.** Basta para el prototipo. Rapier queda para evaluarlo si aparecen
  necesidades reales (la especificación pide evaluarlo solo si es necesario).
- **Detección táctil por heurística.** Se usa `maxTouchPoints`, `(pointer: coarse)` y `ontouchstart`, y el modo
  cambia a táctil al primer toque. Un portátil con pantalla táctil mostrará los controles aunque los use con teclado.
- **Caras planas.** El terreno usa `toNonIndexed()` y un color por triángulo, para el estilo low poly sin texturas.

## 5. Pruebas realizadas y resultados

### 5.1 Pruebas unitarias (`npm run test`): 90 de 90 correctas

Cubren la lógica pura, sin renderizar:

- **Movimiento**: W/S/A/D con cámara en yaw 0 y π/2, relación con la cámara, velocidades de caminar (3 u/s) y correr (6 u/s),
  normalización de diagonales, aceleración gradual, frenado, sin entrada = sin movimiento, rotación progresiva,
  límite del mundo, colisión que bloquea y desliza, dt inválido o muy grande.
- **Independencia de la tasa de refresco**: la distancia recorrida en 2 s a 30, 60 y 144 Hz difiere menos de 1 %.
- **Colisiones**: empuje exacto hasta radio + radio, esquinas, centros coincidentes, límites.
- **Entrada**: WASD y flechas equivalentes, cancelación de teclas opuestas, Shift izquierdo y derecho,
  prioridad entre joystick y teclado, zona muerta y magnitud limitada del joystick.
- **Cámara**: dirección detrás del avatar, distancia en pantalla vertical, acercamiento por obstáculos,
  distancia mínima.
- **Secuencia W / S / cámara** (`controller/playerStep.test.ts`): tras W la cámara queda detrás del avatar. Con S la cámara
  no se mueve, el avatar gira hacia la cámara sin oscilar y, al soltar S, la cámara da la vuelta y queda detrás del avatar (yaw ≈ π).
  Comprobado: si la cámara sigue al avatar durante S, fallan 5 de estas pruebas.
- **Animación**: idle, walk, run y transición de frenado sin cortar la animación.
- **Terreno y mundo**: altura en el centro y en el borde de la elevación, continuidad, ningún obstáculo bloquea el spawn,
  todo dentro del mundo, sin solapamientos entre obstáculos.
- **Utilidades**: ángulos (cruce de ±π, convergencia) y generador determinista.

### 5.2 Compilación y calidad

- `tsc -b` (TypeScript estricto): sin errores.
- `oxlint` (`npm run lint`): sin errores ni avisos en la última ejecución (código de salida 0).
- `vite build`: correcto. JS de 1.25 MB (345 KB gzip) y GLB de 2.1 MB, muy por debajo del presupuesto de 5-8 MB.
  Vite avisa de un chunk mayor a 500 kB; queda pendiente dividirlo.

### 5.3 Verificación en navegador real (`npm run verify:browser`): 39 de 39 correctas

Se ejecuta sobre el build de producción en **Microsoft Edge** (motor Chromium, WebGL2 con GPU Intel UHD vía ANGLE/D3D11).
Las capturas están en `docs/capturas/`.

| Área | Resultado |
|---|---|
| PC: arranque, WebGL2, renderer, modelo cargado, sin errores de consola | ✅ |
| PC: W avanza, Shift+W corre (7-9 u en 1.8 s, velocidad 6 u/s), D se desplaza lateralmente | ✅ |
| PC: animaciones idle → walk → run → idle | ✅ |
| PC: controles táctiles ocultos | ✅ |
| Modelo inexistente (404): estado "fallback" y error visible en el panel | ✅ |
| Sin WebGL (flags del navegador): alternativa convencional, sin canvas | ✅ |
| Móvil emulado (390×844, `hasTouch`): joystick y botón Correr, detección táctil | ✅ |
| Móvil emulado: el joystick mueve al avatar, `walk` al empujar, `idle` al soltar | ✅ |
| Móvil emulado: botón Correr mantenido activa `run` con el joystick empujado | ✅ |
| Móvil emulado: rotación a horizontal (844×390) y vuelta a vertical, vista y orientación actualizadas | ✅ |
| Móvil emulado: el panel abierto no tapa el joystick | ✅ |

**Errores encontrados durante la verificación y corregidos:**

1. El overlay de carga de Drei cubría el joystick justo después de "ready". Es correcto que bloquee la entrada mientras carga,
   así que la verificación ahora espera a que el overlay se retire.
2. El panel de diagnóstico abierto por defecto tapaba la pantalla en móvil. Ahora arranca colapsado en táctil y mide como máximo el 45 % de la altura.
3. Sin WebGL, el panel se superponía al texto de la alternativa. Ahora arranca colapsado en ese caso.

### 5.4 Medición de FPS

La medición de FPS en el navegador de escritorio (144 FPS, 8 draw calls, 21 946 triángulos) es solo una referencia.
Está limitada por el refresco del monitor y el equipo de desarrollo. No representa un dispositivo móvil de gama media.

## 6. Limitaciones

- **Móvil probado solo por emulación.** Se verificó con Edge en modo táctil emulado (Chrome DevTools Protocol). **No se probó en un teléfono o tableta real.**
  Tampoco se probó en Safari iOS ni en Android/Chrome real, ni la rotación física del dispositivo.
- **Tasas de refresco reales** (60/120/144 Hz en hardware) no se midieron. La independencia se comprueba con pruebas que simulan 30, 60 y 144 Hz.
- **Presupuestos de rendimiento** (FPS en equipos de 4-5 años, memoria, consumo) no se midieron en dispositivos reales.
- **Modelo temporal.** `Soldier.glb` es de los ejemplos de Three.js. Es un soldado, no un personaje cartoon, y no es el definitivo.
  **Verificar su licencia antes de publicar el sitio.**
- **Animación Turn** no disponible en el modelo temporal. La rotación del avatar es progresiva por código, sin clip.
- **Cámara sin control manual.** Se alinea sola con el avatar. No hay órbita con mouse ni arrastre en pantalla. Queda para una tarea posterior.
- **Colisiones solo con obstáculos circulares.** No hay límites de pendiente y los árboles solo colisionan en el tronco.
- **Pérdida de contexto WebGL** solo se registra en el panel; no hay recuperación automática.
- **Panel de diagnóstico visible por defecto en PC.** Pensado para validar la tarea. Habrá que ocultarlo en la versión final.

## 7. Problemas pendientes

1. Probar en teléfonos y tabletas reales (Android Chrome, iOS Safari) y medir FPS, uso de CPU y memoria.
2. Medir los presupuestos de la sección 12 de la especificación en hardware real.
3. Definir y verificar la licencia de un personaje definitivo, con clips `Idle`, `Walk`, `Run`, `Turn` e `Interact`.
4. Dividir el chunk principal (aviso de Vite) cuando se incorpore más contenido.
5. Pantalla de carga propia, en lugar del `Loader` genérico de Drei.
6. Decidir si se conserva el avatar de emergencia o se reemplaza por un fallback más neutral.
7. **Retroceso con S: decidido.** La cámara no se mueve mientras S está pulsado y da la vuelta al soltar. Queda pendiente
   evaluar un retroceso "tipo tanque" (el avatar camina hacia atrás sin girar) si el equipo lo prefiere más adelante.
8. Aviso de consola `THREE.Clock deprecated`, originado en R3F 9 y no en el código de la aplicación. Revisar al actualizar R3F.

## 8. Cómo reemplazar el modelo del personaje

El personaje se configura en `src/config/gameConfig.ts`, en `CHARACTER_CONFIG`:

```ts
export const CHARACTER_CONFIG = {
  modelUrl: `${import.meta.env.BASE_URL}models/character.glb`, // ruta del GLB
  yawOffset: Math.PI,  // corrección de orientación si el modelo no mira hacia +Z (Soldier.glb mira a -Z)
  fadeDuration: 0.25,  // duración del crossfade (s)
  clipNames: { idle: 'Idle', walk: 'Walk', run: 'Run' }, // nombres de los clips en el GLB
};
```

Pasos:

1. **Exportar desde Blender** como GLB (glTF binario) con el esqueleto (armature) y las animaciones incluidas.
   Usar nombres claros para los clips, por ejemplo `Idle`, `Walk`, `Run`.
2. **Escala y origen**: el modelo debe medir unos 1.8 m de alto y tener los pies en el origen (Y = 0).
   Si mide otra cosa, ajustar la altura de cámara en `CAMERA_CONFIG`.
3. **Orientación**: el modelo debe mirar hacia +Z. Si mira en otra dirección, cambiar `yawOffset`
   (por ejemplo `Math.PI` si mira hacia -Z).
4. **Colocar el archivo** en `public/models/character.glb`, o cambiar `modelUrl`.
   Con `base: './'` la ruta relativa funciona en subcarpetas.
5. **Clips**: si el modelo usa otros nombres, cambiar `clipNames`. Si falta un clip, el panel mostrará
   `El modelo no tiene la animación "..."`. Para `Turn` e `Interact` hará falta añadir la lógica en una tarea posterior.
6. **Peso**: mantener el GLB por debajo de 3-5 MB. Para comprimir con Draco o Meshopt hace falta añadir el decodificador al loader.
7. **Validar**: `npm run verify:browser`. Comprobar en el panel que el estado del modelo sea `ready` y que las animaciones
   cambien con W, Shift y el botón Correr.
8. **Licencia**: confirmar que el modelo puede usarse en un sitio público antes de publicarlo.

## 9. Alcance

Esta entrega no incluye contenido profesional, sectores del mundo, interacciones con objetos, UI de ventanas,
menú de pausa, navegación rápida, backend ni guardado. Todo eso queda para las siguientes tareas.
No se realizaron commits.
