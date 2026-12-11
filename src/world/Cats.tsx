import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CAT_PHRASES } from '../i18n/messages';
import { useLanguageStore } from '../i18n/languageStore';
import { useDiagnosticsStore } from '../state/diagnosticsStore';
import { terrainHeightAt } from './terrain';

const MEOW_DISTANCE = 3.8;
const PHRASE_DURATION_SECONDS = 5.5;

interface Waypoint {
  x: number;
  z: number;
}

interface CatConfig {
  name: string;
  bodyColor: string;
  accentColor: string;
  bellyColor?: string;
  spots?: Array<{ pos: [number, number, number]; scale: [number, number, number]; color: string }>;
  waypoints: Waypoint[];
  speed: number;
  phaseOffset: number;
}

const CATS: CatConfig[] = [
  {
    name: 'Chuky',
    bodyColor: '#8d949e',
    accentColor: '#464b54',
    bellyColor: '#f5f4f0',
    spots: [
      // Rayas atigradas en el lomo (gris oscuro y marrón grisáceo)
      { pos: [0, 0.25, 0.12], scale: [0.25, 0.14, 0.055], color: '#464b54' },
      { pos: [0, 0.25, 0.02], scale: [0.25, 0.14, 0.055], color: '#7a6f66' },
      { pos: [0, 0.25, -0.08], scale: [0.25, 0.14, 0.055], color: '#464b54' },
      { pos: [0, 0.25, -0.17], scale: [0.25, 0.14, 0.05], color: '#7a6f66' },
      // Detalle atigrado en la cabeza
      { pos: [0, 0.445, 0.25], scale: [0.14, 0.02, 0.08], color: '#464b54' },
      { pos: [0, 0.37, 0.18], scale: [0.23, 0.06, 0.05], color: '#7a6f66' },
    ],
    waypoints: [
      { x: 1.8, z: 2.2 },
      { x: 6.2, z: 6.8 },
      { x: 2.0, z: 10.2 },
      { x: -2.2, z: 6.4 },
    ],
    speed: 1.15,
    phaseOffset: 0,
  },
  {
    name: 'Maizy',
    bodyColor: '#f5f2eb',
    accentColor: '#8b5530',
    spots: [
      { pos: [0.06, 0.25, -0.05], scale: [0.16, 0.12, 0.22], color: '#8b5530' },
      { pos: [-0.07, 0.23, 0.1], scale: [0.14, 0.11, 0.18], color: '#a5693d' },
      { pos: [0.04, 0.34, 0.24], scale: [0.11, 0.09, 0.11], color: '#8b5530' },
    ],
    waypoints: [
      { x: -3.5, z: -1.2 },
      { x: -9.2, z: 2.4 },
      { x: -6.8, z: 8.2 },
      { x: -1.8, z: 3.6 },
    ],
    speed: 1.05,
    phaseOffset: 2.4,
  },
];

function createNameTagTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 48;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(12, 12, 14, 0.78)';
    ctx.beginPath();
    ctx.roundRect(14, 6, 132, 34, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 244, 245, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#f4f4f5';
    ctx.font = 'bold 20px Consolas, ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, 24);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createSpeechBubbleTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 220;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fafafa';
    ctx.beginPath();
    ctx.roundRect(12, 6, 196, 42, 12);
    ctx.fill();
    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Pequeño pico de globo de diálogo
    ctx.fillStyle = '#fafafa';
    ctx.beginPath();
    ctx.moveTo(100, 47);
    ctx.lineTo(120, 47);
    ctx.lineTo(110, 58);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#18181b';
    ctx.font = 'bold 22px Consolas, ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, 27);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function LowPolyCat({ config }: { config: CatConfig }) {
  const groupRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const frontLeftLegRef = useRef<THREE.Mesh>(null);
  const frontRightLegRef = useRef<THREE.Mesh>(null);
  const backLeftLegRef = useRef<THREE.Mesh>(null);
  const backRightLegRef = useRef<THREE.Mesh>(null);
  const speechSpriteRef = useRef<THREE.Sprite>(null);
  const speechMatRef = useRef<THREE.SpriteMaterial>(null);
  const lastPhraseIdxRef = useRef(-1);

  const labelTexture = useMemo(() => createNameTagTexture(config.name), [config.name]);
  // Los globos se regeneran al cambiar de idioma; las texturas anteriores se liberan.
  const language = useLanguageStore((s) => s.language);
  const speechTextures = useMemo(
    () => CAT_PHRASES[language].map((phrase) => createSpeechBubbleTexture(phrase)),
    [language],
  );
  useEffect(() => {
    // Fuerza a elegir de nuevo la frase en el próximo cuadro con las texturas del idioma actual.
    lastPhraseIdxRef.current = -1;
    return () => speechTextures.forEach((tex) => tex.dispose());
  }, [speechTextures]);

  // Precalcula longitudes de segmentos para recorrer el circuito a velocidad constante
  const pathMeta = useMemo(() => {
    const pts = config.waypoints;
    const lengths: number[] = [];
    let total = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      lengths.push(len);
      total += len;
    }
    return { pts, lengths, total };
  }, [config.waypoints]);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;

    const t = clock.getElapsedTime();
    let dist = ((t * config.speed + config.phaseOffset * 2) % pathMeta.total + pathMeta.total) % pathMeta.total;

    let segIdx = 0;
    while (segIdx < pathMeta.lengths.length - 1 && dist > pathMeta.lengths[segIdx]) {
      dist -= pathMeta.lengths[segIdx];
      segIdx++;
    }

    const a = pathMeta.pts[segIdx];
    const b = pathMeta.pts[(segIdx + 1) % pathMeta.pts.length];
    const alpha = pathMeta.lengths[segIdx] > 0 ? dist / pathMeta.lengths[segIdx] : 0;

    const x = a.x + (b.x - a.x) * alpha;
    const z = a.z + (b.z - a.z) * alpha;
    const groundY = terrainHeightAt(x, z);
    const stepCycle = t * 9 + config.phaseOffset;
    const bob = Math.abs(Math.sin(stepCycle)) * 0.025;

    group.position.set(x, groundY + bob, z);

    // Orientación suave hacia el siguiente punto
    const targetYaw = Math.atan2(b.x - a.x, b.z - a.z);
    const diff = Math.atan2(Math.sin(targetYaw - group.rotation.y), Math.cos(targetYaw - group.rotation.y));
    group.rotation.y += diff * 0.12;

    // Aleteo suave de patas y cola
    const swing = Math.sin(stepCycle) * 0.35;
    if (frontLeftLegRef.current) frontLeftLegRef.current.rotation.x = swing;
    if (backRightLegRef.current) backRightLegRef.current.rotation.x = swing;
    if (frontRightLegRef.current) frontRightLegRef.current.rotation.x = -swing;
    if (backLeftLegRef.current) backLeftLegRef.current.rotation.x = -swing;
    if (tailRef.current) tailRef.current.rotation.z = Math.sin(t * 4.5 + config.phaseOffset) * 0.28;

    // Interacción por proximidad: si el jugador se acerca, muestra globo con Miau! / Grrr
    const speechSprite = speechSpriteRef.current;
    const speechMat = speechMatRef.current;
    if (speechSprite && speechMat) {
      const player = useDiagnosticsStore.getState().player;
      const distToPlayer = Math.hypot(player.x - x, player.z - z);
      const isNear = distToPlayer <= MEOW_DISTANCE;
      speechSprite.visible = isNear;
      if (isNear) {
        const phraseIdx =
          Math.floor((t + config.phaseOffset) / PHRASE_DURATION_SECONDS) % speechTextures.length;
        if (phraseIdx !== lastPhraseIdxRef.current) {
          lastPhraseIdxRef.current = phraseIdx;
          speechMat.map = speechTextures[phraseIdx];
          speechMat.needsUpdate = true;
        }
        speechSprite.position.y = 1.14 + Math.sin(t * 5) * 0.04;
      }
    }
  });

  return (
    <group ref={groupRef} name={`cat-${config.name.toLowerCase()}`}>
      {/* Cuerpo */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[0.24, 0.2, 0.44]} />
        <meshStandardMaterial color={config.bodyColor} roughness={0.9} flatShading />
      </mesh>

      {/* Panza blanca opcional (Chuky) */}
      {config.bellyColor && (
        <mesh position={[0, 0.14, 0.02]}>
          <boxGeometry args={[0.22, 0.08, 0.42]} />
          <meshStandardMaterial color={config.bellyColor} roughness={0.9} flatShading />
        </mesh>
      )}

      {/* Manchas opcionales (Maizy) */}
      {config.spots?.map((spot, i) => (
        <mesh key={i} position={spot.pos} scale={spot.scale}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={spot.color} roughness={0.9} flatShading />
        </mesh>
      ))}

      {/* Cabeza */}
      <mesh position={[0, 0.34, 0.24]} castShadow>
        <boxGeometry args={[0.22, 0.2, 0.22]} />
        <meshStandardMaterial color={config.bodyColor} roughness={0.9} flatShading />
      </mesh>

      {/* Orejas */}
      <mesh position={[-0.075, 0.47, 0.24]}>
        <coneGeometry args={[0.045, 0.09, 4]} />
        <meshStandardMaterial color={config.accentColor} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0.075, 0.47, 0.24]}>
        <coneGeometry args={[0.045, 0.09, 4]} />
        <meshStandardMaterial color={config.bodyColor} roughness={0.9} flatShading />
      </mesh>

      {/* Ojos y nariz */}
      <mesh position={[-0.055, 0.36, 0.355]}>
        <boxGeometry args={[0.03, 0.035, 0.015]} />
        <meshStandardMaterial color="#18181b" roughness={0.5} />
      </mesh>
      <mesh position={[0.055, 0.36, 0.355]}>
        <boxGeometry args={[0.03, 0.035, 0.015]} />
        <meshStandardMaterial color="#18181b" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.32, 0.358]}>
        <boxGeometry args={[0.035, 0.025, 0.015]} />
        <meshStandardMaterial color="#e89ca8" roughness={0.7} />
      </mesh>

      {/* Cola levantada con movimiento */}
      <mesh ref={tailRef} position={[0, 0.34, -0.24]} rotation-x={-0.45}>
        <boxGeometry args={[0.055, 0.26, 0.055]} />
        <meshStandardMaterial color={config.accentColor} roughness={0.9} flatShading />
      </mesh>

      {/* 4 Patitas */}
      <mesh ref={frontLeftLegRef} position={[-0.075, 0.08, 0.14]}>
        <boxGeometry args={[0.065, 0.16, 0.065]} />
        <meshStandardMaterial color={config.bodyColor} roughness={0.9} flatShading />
      </mesh>
      <mesh ref={frontRightLegRef} position={[0.075, 0.08, 0.14]}>
        <boxGeometry args={[0.065, 0.16, 0.065]} />
        <meshStandardMaterial color={config.bodyColor} roughness={0.9} flatShading />
      </mesh>
      <mesh ref={backLeftLegRef} position={[-0.075, 0.08, -0.14]}>
        <boxGeometry args={[0.065, 0.16, 0.065]} />
        <meshStandardMaterial color={config.bodyColor} roughness={0.9} flatShading />
      </mesh>
      <mesh ref={backRightLegRef} position={[0.075, 0.08, -0.14]}>
        <boxGeometry args={[0.065, 0.16, 0.065]} />
        <meshStandardMaterial color={config.bodyColor} roughness={0.9} flatShading />
      </mesh>

      {/* Etiqueta liviana con el nombre */}
      <sprite position={[0, 0.78, 0]} scale={[0.95, 0.28, 1]}>
        <spriteMaterial map={labelTexture} transparent depthWrite={false} />
      </sprite>

      {/* Globo de diálogo al acercarse (Miau! / Miau miau~ / Grrr... / Prrr) */}
      <sprite ref={speechSpriteRef} position={[0, 1.14, 0]} scale={[1.35, 0.4, 1]} visible={false}>
        <spriteMaterial ref={speechMatRef} map={speechTextures[0]} transparent depthWrite={false} />
      </sprite>
    </group>
  );
}

/**
 * Dos gatitos Low Poly livianos (Chuky y Maizy) paseando por la pradera central.
 */
export function Cats() {
  return (
    <group name="world-cats">
      {CATS.map((cat) => (
        <LowPolyCat key={cat.name} config={cat} />
      ))}
    </group>
  );
}
