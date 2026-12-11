import { Sky } from '@react-three/drei';

interface SceneLightingProps {
  /** En escritorio se activan sombras suaves y económicas; en táctil se prioriza fluidez. */
  shadowsEnabled: boolean;
  /** Resolución del mapa de sombras (px por lado). Media usa 512 y Alta 1024. */
  shadowMapSize?: number;
}

/**
 * Ambientación natural: cielo con sol, luz solar cálida, luz hemisférica y niebla suave.
 * Usa solo 1 luz direccional + 1 hemisférica + 1 ambiental para mantener costo mínimo en GPU.
 */
export function SceneLighting({ shadowsEnabled, shadowMapSize = 1024 }: SceneLightingProps) {
  return (
    <>
      <Sky
        distance={450000}
        sunPosition={[115, 74, 80]}
        inclination={0.56}
        azimuth={0.24}
        turbidity={2.2}
        rayleigh={1.65}
      />
      <fog attach="fog" args={['#d4eef8', 75, 220]} />
      <hemisphereLight args={['#e6f6ff', '#507d40', 1.2]} />
      <ambientLight intensity={0.24} />
      <directionalLight
        position={[55, 72, 42]}
        intensity={1.75}
        color="#ffebd2"
        castShadow={shadowsEnabled}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={15}
        shadow-camera-far={185}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-bias={-0.0005}
      />
    </>
  );
}
