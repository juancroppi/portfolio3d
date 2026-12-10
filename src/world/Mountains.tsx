import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry, Color, ConeGeometry } from 'three';
import { createSeededRandom } from '../shared/random';
import { MOUNTAIN_PEAKS, type MountainPeakDef } from './mapConfig';
import { terrainHeightAt } from './terrain';

const ROCK_BASE = new Color('#6d7a82');
const ROCK_MID = new Color('#8c969e');
const SNOW_CAP = new Color('#eef4f7');

/**
 * Construye una montaña Low Poly facetada con ligera irregularidad en sus aristas
 * y cumbre nevada por color de vértice.
 */
function buildPeakGeometry(peak: MountainPeakDef, seed: number): BufferGeometry {
  const cone = new ConeGeometry(peak.radius, peak.height, 7, 3, false);
  const rand = createSeededRandom(seed);

  // Deforma suavemente los anillos intermedios para evitar conos geométricos rígidos.
  const pos = cone.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const normY = (y + peak.height * 0.5) / peak.height; // 0 en base, 1 en cumbre
    if (normY > 0.05 && normY < 0.96) {
      const jitter = 0.85 + rand() * 0.3;
      pos.setX(i, x * jitter);
      pos.setZ(i, z * jitter);
    }
  }

  const geom = cone.toNonIndexed();
  cone.dispose();
  geom.computeVertexNormals();

  const p = geom.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const color = new Color();

  for (let v = 0; v < p.count; v += 3) {
    const avgY = (p.getY(v) + p.getY(v + 1) + p.getY(v + 2)) / 3;
    const normY = (avgY + peak.height * 0.5) / peak.height;

    if (normY >= peak.snowLine) {
      color.copy(SNOW_CAP);
    } else {
      const t = Math.max(0, Math.min(1, normY / peak.snowLine));
      color.copy(ROCK_BASE).lerp(ROCK_MID, t);
    }
    color.offsetHSL(0, 0, (rand() - 0.5) * 0.03);

    for (let c = 0; c < 3; c++) {
      const idx = (v + c) * 3;
      colors[idx] = color.r;
      colors[idx + 1] = color.g;
      colors[idx + 2] = color.b;
    }
  }

  geom.setAttribute('color', new BufferAttribute(colors, 3));
  return geom;
}

/**
 * Picos montañosos Low Poly que enmarcan el horizonte norte y noreste.
 */
export function Mountains() {
  const peaks = useMemo(
    () =>
      MOUNTAIN_PEAKS.map((peak, index) => ({
        peak,
        baseY: terrainHeightAt(peak.x, peak.z) - 1.5,
        geometry: buildPeakGeometry(peak, 4000 + index * 37),
      })),
    [],
  );

  useEffect(
    () => () => {
      for (const item of peaks) item.geometry.dispose();
    },
    [peaks],
  );

  return (
    <group name="mountains">
      {peaks.map(({ peak, baseY, geometry }, i) => (
        <mesh
          key={`peak-${i}`}
          geometry={geometry}
          position={[peak.x, baseY + peak.height * 0.5, peak.z]}
          rotation-y={peak.rotation}
          receiveShadow
        >
          <meshStandardMaterial vertexColors flatShading roughness={0.92} metalness={0.0} />
        </mesh>
      ))}
    </group>
  );
}
