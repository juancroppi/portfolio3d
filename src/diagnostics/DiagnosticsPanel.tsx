import { useDiagnosticsStore } from '../state/diagnosticsStore';
import { useInputStore } from '../state/inputStore';
import type { WebGLCapability } from '../device/webgl';
import styles from './DiagnosticsPanel.module.css';

interface DiagnosticsPanelProps {
  capability: WebGLCapability;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
    </div>
  );
}

function formatNumber(value: number, digits = 0): string {
  return value.toFixed(digits);
}

/** Panel de diagnóstico HTML superpuesto. Se actualiza ~2 veces por segundo. */
export function DiagnosticsPanel({ capability }: DiagnosticsPanelProps) {
  const panelOpen = useDiagnosticsStore((s) => s.panelOpen);
  const togglePanel = useDiagnosticsStore((s) => s.togglePanel);
  const render = useDiagnosticsStore((s) => s.render);
  const player = useDiagnosticsStore((s) => s.player);
  const device = useDiagnosticsStore((s) => s.device);
  const orientation = useDiagnosticsStore((s) => s.orientation);
  const renderer = useDiagnosticsStore((s) => s.renderer);
  const webglVersion = useDiagnosticsStore((s) => s.webglVersion);
  const characterStatus = useDiagnosticsStore((s) => s.characterStatus);
  const errors = useDiagnosticsStore((s) => s.errors);
  const inputMode = useInputStore((s) => s.inputMode);

  return (
    <aside className={styles.panel} aria-label="Panel de diagnóstico">
      <button
        type="button"
        className={styles.toggle}
        onClick={togglePanel}
        aria-expanded={panelOpen}
        aria-label="Diagnóstico"
        title="Diagnóstico"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      </button>

      {panelOpen && (
        <div className={styles.body}>
          <h2 className={styles.heading}>Rendimiento</h2>
          <Row label="FPS" value={formatNumber(render.fps, 1)} />
          <Row label="Frame (ms)" value={formatNumber(render.frameTimeMs, 2)} />
          <Row label="Pixel ratio" value={formatNumber(render.pixelRatio, 2)} />
          <Row label="Buffer" value={render.drawingBuffer} />
          <Row label="Vista CSS" value={render.cssSize} />
          <Row label="Draw calls" value={String(render.drawCalls)} />
          <Row label="Triángulos" value={String(render.triangles)} />
          <Row label="Geometrías / texturas" value={`${render.geometries} / ${render.textures}`} />

          <h2 className={styles.heading}>Dispositivo</h2>
          <Row label="WebGL" value={capability.supported ? `WebGL${webglVersion ?? capability.version ?? ''}` : 'no disponible'} />
          <Row label="Renderer" value={renderer} />
          <Row label="Táctil (heurística)" value={device.touchCapable ? 'sí' : 'no'} />
          <Row label="Puntero grueso" value={device.coarsePointer ? 'sí' : 'no'} />
          <Row label="Puntos táctiles" value={String(device.maxTouchPoints)} />
          <Row label="Orientación" value={orientation} />
          <Row label="Pantalla" value={`${device.screenSize} @${device.devicePixelRatio}x`} />
          <Row label="Núcleos / RAM" value={`${device.logicalCores ?? '?'} / ${device.deviceMemoryGb ?? '?'} GB`} />
          <Row label="Modo de entrada" value={inputMode} />

          <h2 className={styles.heading}>Personaje</h2>
          <Row label="Modelo" value={characterStatus} />
          <Row label="Animación" value={player.clip} />
          <Row label="Posición" value={`${formatNumber(player.x, 1)}, ${formatNumber(player.z, 1)}`} />
          <Row label="Velocidad" value={formatNumber(player.speed, 2)} />
          <Row label="Colisión" value={player.blocked ? 'contacto' : 'libre'} />

          <h2 className={styles.heading}>Errores ({errors.length})</h2>
          {errors.length === 0 ? (
            <p className={styles.ok}>Sin errores registrados.</p>
          ) : (
            <ul className={styles.errors}>
              {errors.slice(0, 5).map((entry) => (
                <li key={entry.id}>
                  <span className={styles.errorSource}>[{entry.source}]</span> {entry.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </aside>
  );
}
