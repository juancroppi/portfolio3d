import { describe, expect, it } from 'vitest';
import { createPlayerRuntime, type PlayerRuntime } from '../character/avatarRuntime';
import { behindDirection } from '../camera/cameraMath';
import type { MovementInput } from '../input/inputMapping';
import { wrapAngle } from '../shared/angle';
import { stepPlayer, type PlayerEnvironment } from './playerStep';
import { cameraFollowsAvatar, isBackwardDominant } from './movementFrame';

const ENV: PlayerEnvironment = { obstacles: [], limit: 1000 };
const DT = 1 / 60;

const W: MovementInput = { moveX: 0, moveY: 1, running: false };
const S: MovementInput = { moveX: 0, moveY: -1, running: false };
const IDLE: MovementInput = { moveX: 0, moveY: 0, running: false };

interface Sample {
  z: number;
  yaw: number;
  cameraYaw: number;
  velZ: number;
}

/** Ejecuta fases [entrada, segundos] y devuelve una muestra por cuadro. */
function run(phases: Array<[MovementInput, number]>, start: PlayerRuntime = createPlayerRuntime()) {
  let state = start;
  const trace: Sample[] = [];
  for (const [input, seconds] of phases) {
    const steps = Math.round(seconds / DT);
    for (let i = 0; i < steps; i++) {
      state = stepPlayer(state, input, ENV, DT);
      trace.push({ z: state.z, yaw: state.yaw, cameraYaw: state.cameraYaw, velZ: state.velZ });
    }
  }
  return { state, trace };
}

/** Dirección horizontal hacia la que mira el avatar (convención de movement.ts). */
function forwardOf(yaw: number) {
  return { x: Math.sin(yaw), z: Math.cos(yaw) };
}

/** Índice (último cuadro) al final de una fase, dados los segundos acumulados. */
function frameAt(seconds: number) {
  return Math.round(seconds / DT) - 1;
}

describe('stepPlayer: W', () => {
  it('avanza en +Z con la cámara detrás y el avatar mirando hacia donde camina', () => {
    const { state } = run([[W, 2]]);
    expect(state.z).toBeGreaterThan(4);
    expect(Math.abs(wrapAngle(state.yaw))).toBeLessThan(0.05);
    expect(Math.abs(wrapAngle(state.cameraYaw))).toBeLessThan(0.05);
  });

  it('la cámara queda en el lado opuesto a donde mira el avatar', () => {
    const { state } = run([[W, 2]]);
    const camera = behindDirection(state.cameraYaw);
    const forward = forwardOf(state.yaw);
    // Cámara detrás: su dirección desde el avatar es opuesta al avance (producto punto ≈ -1).
    expect(camera.x * forward.x + camera.z * forward.z).toBeLessThan(-0.99);
  });
});

describe('stepPlayer: S (retroceder)', () => {
  // Cámara detrás (yaw 0 = cámara en -Z). S: el avatar camina hacia la cámara.
  const phases: Array<[MovementInput, number]> = [
    [W, 1.5],
    [IDLE, 2],
    [S, 3],
  ];

  it('la cámara no se mueve mientras S está pulsado', () => {
    const { trace } = run(phases);
    const sStart = frameAt(3.5);
    const sEnd = frameAt(6.5);
    const cameraAtStart = trace[sStart].cameraYaw;
    for (let i = sStart; i <= sEnd; i++) {
      expect(trace[i].cameraYaw).toBe(cameraAtStart);
    }
  });

  it('no oscila: tras girar, la velocidad mantiene el mismo sentido durante S', () => {
    const { trace } = run(phases);
    const sStart = frameAt(3.5) + 1;
    const settled = trace.slice(sStart + Math.round(0.6 / DT), frameAt(6.5));
    expect(settled.every((s) => s.velZ < 0)).toBe(true);
  });

  it('el avatar gira hacia -Z y camina hacia la cámara', () => {
    const { trace } = run(phases);
    const atEnd = trace[frameAt(6.5)];
    expect(Math.abs(wrapAngle(atEnd.yaw - Math.PI))).toBeLessThan(0.1);
    expect(atEnd.z).toBeLessThan(trace[frameAt(3.5)].z);
  });

  it('al soltar S la cámara da la vuelta y queda al otro lado del avatar', () => {
    const { trace } = run([...phases, [IDLE, 3]]);
    // Antes de S la cámara estaba en -Z (yaw 0). Tras soltar debe quedar en +Z (yaw ≈ π).
    const afterRelease = trace[trace.length - 1];
    expect(Math.abs(wrapAngle(afterRelease.cameraYaw - Math.PI))).toBeLessThan(0.05);
    expect(Math.abs(wrapAngle(afterRelease.cameraYaw - afterRelease.yaw))).toBeLessThan(0.05);
  });
});

describe('stepPlayer: W después de retroceder', () => {
  it('W tras S avanza en la dirección en que mira la cámara', () => {
    const { state } = run([
      [W, 1.5],
      [IDLE, 2],
      [S, 2],
      [IDLE, 3],
      [W, 1],
    ]);
    const camera = forwardOf(state.cameraYaw);
    const velocityLength = Math.hypot(state.velX, state.velZ);
    const alignment = (state.velX * camera.x + state.velZ * camera.z) / velocityLength;
    expect(alignment).toBeGreaterThan(0.95);
  });
});

describe('reglas de la cámara al retroceder', () => {
  it('S domina cuando el componente hacia atrás es el mayor', () => {
    expect(isBackwardDominant(S)).toBe(true);
    expect(isBackwardDominant({ moveX: 0.4, moveY: -0.9, running: false })).toBe(true);
  });

  it('W, A, D y reposo no son retroceso', () => {
    expect(isBackwardDominant(W)).toBe(false);
    expect(isBackwardDominant({ moveX: 1, moveY: 0, running: false })).toBe(false);
    expect(isBackwardDominant(IDLE)).toBe(false);
  });

  it('S con el componente lateral mayor no cuenta como retroceso', () => {
    expect(isBackwardDominant({ moveX: 0.9, moveY: -0.3, running: false })).toBe(false);
  });

  it('la cámara solo sigue al avatar cuando no se retrocede', () => {
    expect(cameraFollowsAvatar(W)).toBe(true);
    expect(cameraFollowsAvatar(IDLE)).toBe(true);
    expect(cameraFollowsAvatar(S)).toBe(false);
  });
});

describe('stepPlayer: control de cámara con mouse (PC)', () => {
  it('mover el mouse rota cameraYaw y ajusta cameraPitch dentro de límites seguros', () => {
    const start = createPlayerRuntime();
    const turned = stepPlayer(start, IDLE, ENV, DT, { dx: 120, dy: 80, manualCamera: true });
    expect(turned.cameraYaw).not.toBe(start.cameraYaw);
    expect(turned.cameraPitch).toBeGreaterThan(start.cameraPitch);

    // Extremos de pitch quedan limitados para no voltear la cámara ni enterrarla.
    const upExtreme = stepPlayer(start, IDLE, ENV, DT, { dx: 0, dy: -10000, manualCamera: true });
    const downExtreme = stepPlayer(start, IDLE, ENV, DT, { dx: 0, dy: 10000, manualCamera: true });
    expect(upExtreme.cameraPitch).toBeGreaterThan(-0.3);
    expect(downExtreme.cameraPitch).toBeLessThan(0.8);
  });

  it('en modo cámara manual, la cámara no se auto-alinea al caminar lateralmente', () => {
    let state = createPlayerRuntime();
    const initialYaw = state.cameraYaw;
    for (let i = 0; i < 60; i++) {
      state = stepPlayer(state, { moveX: 1, moveY: 0, running: false }, ENV, DT, {
        dx: 0,
        dy: 0,
        manualCamera: true,
      });
    }
    expect(state.cameraYaw).toBe(initialYaw);
  });

  it('la sensibilidad personalizada escala proporcionalmente el giro de cámara', () => {
    const start = createPlayerRuntime();
    const low = stepPlayer(start, IDLE, ENV, DT, { dx: 100, dy: 0, manualCamera: true, sensitivity: 0.001 });
    const high = stepPlayer(start, IDLE, ENV, DT, { dx: 100, dy: 0, manualCamera: true, sensitivity: 0.004 });
    expect(Math.abs(high.cameraYaw - start.cameraYaw)).toBeCloseTo(
      Math.abs(low.cameraYaw - start.cameraYaw) * 4,
      6,
    );
  });
});
