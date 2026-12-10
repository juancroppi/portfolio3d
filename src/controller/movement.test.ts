import { describe, expect, it } from 'vitest';
import { MOVEMENT_CONFIG } from '../config/gameConfig';
import type { MovementInput } from '../input/inputMapping';
import { stepMovement, type MovementBody, type MovementEnvironment } from './movement';
import type { CircleObstacle } from './collision';

const NO_OBSTACLES: CircleObstacle[] = [];
const LIMIT = 1000;

function freshBody(overrides: Partial<MovementBody> = {}): MovementBody {
  return { x: 0, z: 0, velX: 0, velZ: 0, yaw: 0, ...overrides };
}

function env(overrides: Partial<MovementEnvironment> = {}): MovementEnvironment {
  return { cameraYaw: 0, obstacles: NO_OBSTACLES, limit: LIMIT, ...overrides };
}

const forward: MovementInput = { moveX: 0, moveY: 1, running: false };

/** Simula `seconds` de movimiento con paso fijo `hz` y devuelve el estado final. */
function simulate(
  input: MovementInput,
  seconds: number,
  hz: number,
  environment: MovementEnvironment = env(),
  start: MovementBody = freshBody(),
) {
  const dt = 1 / hz;
  const steps = Math.round(seconds * hz);
  let body: MovementBody = start;
  let last = stepMovement(body, input, environment, dt);
  body = last;
  for (let i = 1; i < steps; i++) {
    last = stepMovement(body, input, environment, dt);
    body = last;
  }
  return last;
}

describe('stepMovement: direcciones relativas a la cámara', () => {
  it('W con la cámara en yaw 0 avanza hacia +Z', () => {
    const result = simulate(forward, 1, 60);
    expect(result.z).toBeGreaterThan(1);
    expect(Math.abs(result.x)).toBeLessThan(1e-9);
  });

  it('S con la cámara en yaw 0 retrocede hacia -Z', () => {
    const result = simulate({ moveX: 0, moveY: -1, running: false }, 1, 60);
    expect(result.z).toBeLessThan(-1);
    expect(Math.abs(result.x)).toBeLessThan(1e-9);
  });

  it('D con la cámara en yaw 0 se desplaza hacia -X (derecha de la cámara)', () => {
    const result = simulate({ moveX: 1, moveY: 0, running: false }, 1, 60);
    expect(result.x).toBeLessThan(-1);
    expect(Math.abs(result.z)).toBeLessThan(1e-9);
  });

  it('A con la cámara en yaw 0 se desplaza hacia +X (izquierda de la cámara)', () => {
    const result = simulate({ moveX: -1, moveY: 0, running: false }, 1, 60);
    expect(result.x).toBeGreaterThan(1);
    expect(Math.abs(result.z)).toBeLessThan(1e-9);
  });

  it('el movimiento sigue a la cámara: con yaw π/2, W avanza hacia +X', () => {
    const result = simulate(forward, 1, 60, env({ cameraYaw: Math.PI / 2 }));
    expect(result.x).toBeGreaterThan(1);
    expect(Math.abs(result.z)).toBeLessThan(1e-9);
  });

  it('cada tecla de dirección produce un vector ortogonal al anterior en el plano', () => {
    const w = simulate(forward, 1, 60);
    const d = simulate({ moveX: 1, moveY: 0, running: false }, 1, 60);
    const dot = w.x * d.x + w.z * d.z;
    expect(Math.abs(dot)).toBeLessThan(1e-6);
  });
});

describe('stepMovement: velocidad, aceleración y desaceleración', () => {
  it('caminar alcanza la velocidad de caminar y no la supera', () => {
    const result = simulate(forward, 3, 60);
    expect(result.speed).toBeCloseTo(MOVEMENT_CONFIG.walkSpeed, 3);
  });

  it('correr alcanza la velocidad de correr', () => {
    const result = simulate({ ...forward, running: true }, 3, 60);
    expect(result.speed).toBeCloseTo(MOVEMENT_CONFIG.runSpeed, 3);
  });

  it('una diagonal (W+D) no es más rápida que una dirección simple', () => {
    const diagonal = simulate({ moveX: 1, moveY: 1, running: false }, 3, 60);
    expect(diagonal.speed).toBeCloseTo(MOVEMENT_CONFIG.walkSpeed, 3);
  });

  it('la aceleración es gradual: el primer cuadro no alcanza la velocidad final', () => {
    const first = stepMovement(freshBody(), forward, env(), 1 / 60);
    expect(first.speed).toBeGreaterThan(0);
    expect(first.speed).toBeLessThan(MOVEMENT_CONFIG.walkSpeed * 0.5);
  });

  it('al soltar la tecla el avatar se detiene con desaceleración', () => {
    const moving = simulate(forward, 2, 60);
    const stopping = simulate({ moveX: 0, moveY: 0, running: false }, 2, 60, env(), moving);
    expect(stopping.speed).toBeLessThan(0.01);
    expect(stopping.hasInput).toBe(false);
  });

  it('sin entrada y sin velocidad el avatar no se mueve', () => {
    const result = simulate({ moveX: 0, moveY: 0, running: false }, 1, 60);
    expect(result.x).toBe(0);
    expect(result.z).toBe(0);
    expect(result.hasInput).toBe(false);
  });
});

describe('stepMovement: independencia de la tasa de refresco', () => {
  it('recorre prácticamente la misma distancia a 30, 60 y 144 Hz', () => {
    const distanceAt = (hz: number) => {
      const r = simulate(forward, 2, hz);
      return Math.hypot(r.x, r.z);
    };

    const d30 = distanceAt(30);
    const d60 = distanceAt(60);
    const d144 = distanceAt(144);

    expect(Math.abs(d30 - d144) / d144).toBeLessThan(0.01);
    expect(Math.abs(d60 - d144) / d144).toBeLessThan(0.005);
  });

  it('la velocidad estable es la misma a cualquier frecuencia', () => {
    expect(simulate(forward, 3, 30).speed).toBeCloseTo(simulate(forward, 3, 144).speed, 3);
  });

  it('un salto grande de tiempo (pestaña en segundo plano) está limitado', () => {
    const result = stepMovement(freshBody({ velZ: MOVEMENT_CONFIG.walkSpeed }), forward, env(), 5);
    // Con dt limitado a maxStepSeconds, la posición avanza a lo sumo un paso corto.
    expect(result.z).toBeLessThan(MOVEMENT_CONFIG.walkSpeed * MOVEMENT_CONFIG.maxStepSeconds + 1e-6);
  });

  it('dt inválido (NaN o negativo) no mueve al avatar', () => {
    const nan = stepMovement(freshBody(), forward, env(), Number.NaN);
    const negative = stepMovement(freshBody(), forward, env(), -0.5);
    expect(nan.x).toBe(0);
    expect(nan.z).toBe(0);
    expect(negative.z).toBe(0);
  });
});

describe('stepMovement: rotación progresiva', () => {
  it('el avatar gira hacia la dirección de movimiento sin hacerlo de golpe', () => {
    // Con cámara en yaw 0, D se mueve hacia -X: el yaw objetivo es -π/2.
    const first = stepMovement(freshBody(), { moveX: 1, moveY: 0, running: false }, env(), 1 / 60);
    expect(first.yaw).toBeLessThan(0);
    expect(first.yaw).toBeGreaterThan(-Math.PI / 2);
  });

  it('después de un segundo el avatar está casi orientado hacia el movimiento', () => {
    const result = simulate({ moveX: 1, moveY: 0, running: false }, 1.5, 60);
    expect(result.yaw).toBeCloseTo(-Math.PI / 2, 1);
  });

  it('sin movimiento el avatar conserva su orientación', () => {
    const result = simulate({ moveX: 0, moveY: 0, running: false }, 1, 60, env(), freshBody({ yaw: 1.2 }));
    expect(result.yaw).toBeCloseTo(1.2, 9);
  });
});

describe('stepMovement: colisiones y límites', () => {
  it('no atraviesa un obstáculo sólido que está en su camino', () => {
    const obstacle: CircleObstacle = { x: 0, z: 2.5, radius: 0.5 };
    const result = simulate(forward, 3, 60, env({ obstacles: [obstacle] }));

    const distance = Math.hypot(result.x - obstacle.x, result.z - obstacle.z);
    expect(distance).toBeGreaterThanOrEqual(obstacle.radius + MOVEMENT_CONFIG.characterRadius - 1e-6);
    expect(result.blocked).toBe(true);
  });

  it('al chocar de lado con un obstáculo sigue moviéndose (desliza) en vez de quedarse pegado', () => {
    const obstacle: CircleObstacle = { x: 0, z: 2.5, radius: 0.5 };
    // Trayectoria que roza el obstáculo: a 0.49 u de su centro (< 0.85 de contacto).
    const grazing: MovementInput = { moveX: 0.2, moveY: 1, running: false };
    const environment = env({ obstacles: [obstacle] });

    let last = stepMovement(freshBody(), grazing, environment, 1 / 60);
    let everBlocked = last.blocked;
    for (let i = 1; i < 180; i++) {
      last = stepMovement(last, grazing, environment, 1 / 60);
      everBlocked = everBlocked || last.blocked;
    }

    // El contacto ocurre en algún paso (blocked es por paso), y después no se queda parado.
    expect(everBlocked).toBe(true);
    expect(last.speed).toBeGreaterThan(1);
    expect(last.z).toBeGreaterThan(obstacle.z);
  });

  it('no sale del límite del mundo', () => {
    const limit = 4;
    const result = simulate({ moveX: 1, moveY: 0, running: true }, 10, 60, env({ limit }), freshBody());
    expect(result.x).toBeLessThanOrEqual(limit + 1e-9);
    expect(result.blocked).toBe(true);
  });

  it('sin colisiones no informa bloqueo', () => {
    const result = simulate(forward, 1, 60);
    expect(result.blocked).toBe(false);
  });
});
