import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import { useDiagnosticsStore } from '../state/diagnosticsStore';
import { useInteractionStore } from '../state/interactionStore';
import styles from './ControlsHint.module.css';

/**
 * Ayudas contextuales dentro del mundo 3D:
 * - En PC: aviso intermitente de cámara con mouse + barra inferior de teclas.
 * - En móvil vertical: aviso intermitente recomendando girar el teléfono a horizontal.
 */
export function ControlsHint() {
  const touchCapable = useDiagnosticsStore((s) => s.device.touchCapable);
  const modalOpen = useInteractionStore((s) => s.openContentId !== null);
  const { t } = useI18n();
  const [pointerLocked, setPointerLocked] = useState(
    () => typeof document !== 'undefined' && Boolean(document.pointerLockElement),
  );

  useEffect(() => {
    if (touchCapable) return;
    const onLockChange = () => {
      setPointerLocked(Boolean(document.pointerLockElement));
    };
    document.addEventListener('pointerlockchange', onLockChange);
    return () => document.removeEventListener('pointerlockchange', onLockChange);
  }, [touchCapable]);

  return (
    <>
      {!modalOpen && (
        <p className={styles.rotateNotice} role="status" aria-live="polite">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="6" y="3" width="12" height="18" rx="2" />
            <path d="M12 17h.01" />
            <path d="M21 12a9 9 0 0 1-3 6.7" />
            <polyline points="21 15 21 12 18 12" />
          </svg>
          <span>{t('controls.rotate')}</span>
        </p>
      )}

      {!touchCapable && (
        <>
          {!modalOpen && (
            <p className={styles.mouseNotice} role="status" aria-live="polite">
              {pointerLocked ? t('controls.releaseCursor') : t('controls.clickCamera')}
            </p>
          )}
          <p className={styles.hint}>
            <strong>WASD</strong> / {t('controls.keysArrows')}: {t('controls.keysMove')} ·{' '}
            <strong>Shift</strong>: {t('controls.keysRun')} ·{' '}
            <strong>E</strong>: {t('controls.keysInteract')}
          </p>
        </>
      )}
    </>
  );
}
