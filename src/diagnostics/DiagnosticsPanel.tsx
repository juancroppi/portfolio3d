import { useI18n } from '../i18n/useI18n';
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
  const { t } = useI18n();

  const yesNo = (value: boolean) => (value ? t('diag.value.yes') : t('diag.value.no'));
  const orientationLabel =
    orientation === 'portrait' ? t('diag.value.portrait') : t('diag.value.landscape');

  return (
    <aside className={styles.panel} aria-label={t('diag.panel')}>
      <button
        type="button"
        className={styles.toggle}
        onClick={togglePanel}
        aria-expanded={panelOpen}
        aria-label={t('diag.toggle')}
        title={t('diag.toggle')}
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
          <h2 className={styles.heading}>{t('diag.performance')}</h2>
          <Row label="FPS" value={formatNumber(render.fps, 1)} />
          <Row label="Frame (ms)" value={formatNumber(render.frameTimeMs, 2)} />
          <Row label="Pixel ratio" value={formatNumber(render.pixelRatio, 2)} />
          <Row label="Buffer" value={render.drawingBuffer} />
          <Row label={t('diag.row.cssView')} value={render.cssSize} />
          <Row label="Draw calls" value={String(render.drawCalls)} />
          <Row label={t('diag.row.triangles')} value={String(render.triangles)} />
          <Row label={t('diag.row.geometryTexture')} value={`${render.geometries} / ${render.textures}`} />

          <h2 className={styles.heading}>{t('diag.device')}</h2>
          <Row
            label="WebGL"
            value={
              capability.supported
                ? `WebGL${webglVersion ?? capability.version ?? ''}`
                : t('diag.row.unavailable')
            }
          />
          <Row label="Renderer" value={renderer} />
          <Row label={t('diag.row.touch')} value={yesNo(device.touchCapable)} />
          <Row label={t('diag.row.coarse')} value={yesNo(device.coarsePointer)} />
          <Row label={t('diag.row.touchPoints')} value={String(device.maxTouchPoints)} />
          <Row label={t('diag.row.orientation')} value={orientationLabel} />
          <Row label={t('diag.row.screen')} value={`${device.screenSize} @${device.devicePixelRatio}x`} />
          <Row
            label={t('diag.row.coresRam')}
            value={`${device.logicalCores ?? '?'} / ${device.deviceMemoryGb ?? '?'} GB`}
          />
          <Row label={t('diag.row.inputMode')} value={inputMode} />

          <h2 className={styles.heading}>{t('diag.character')}</h2>
          <Row label={t('diag.row.model')} value={characterStatus} />
          <Row label={t('diag.row.animation')} value={player.clip} />
          <Row
            label={t('diag.row.position')}
            value={`${formatNumber(player.x, 1)}, ${formatNumber(player.z, 1)}`}
          />
          <Row label={t('diag.row.speed')} value={formatNumber(player.speed, 2)} />
          <Row
            label={t('diag.row.collision')}
            value={player.blocked ? t('diag.value.contact') : t('diag.value.free')}
          />

          <h2 className={styles.heading}>{t('diag.errors', { count: errors.length })}</h2>
          {errors.length === 0 ? (
            <p className={styles.ok}>{t('diag.noErrors')}</p>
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
