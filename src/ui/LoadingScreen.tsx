import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { useI18n } from '../i18n/useI18n';
import styles from './LoadingScreen.module.css';

/**
 * Pantalla de carga propia del mundo 3D.
 * Reemplaza al Loader genérico de Drei con la estética de Portfolio World
 * y se desmonta al completar la carga para no interceptar clics ni toques.
 */
export function LoadingScreen() {
  const { active, progress } = useProgress();
  const { t } = useI18n();
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  const clamped = Math.min(100, Math.max(0, Math.round(progress)));

  useEffect(() => {
    if (!active && progress >= 100) {
      const fadeTimer = window.setTimeout(() => setFading(true), 120);
      const hideTimer = window.setTimeout(() => setVisible(false), 450);
      return () => {
        window.clearTimeout(fadeTimer);
        window.clearTimeout(hideTimer);
      };
    }
    return undefined;
  }, [active, progress]);

  if (!visible) return null;

  return (
    <div
      className={`${styles.overlay} ${fading ? styles.fading : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`${t('loader.loading')} ${clamped}%`}
    >
      <div className={styles.card}>
        <p className={styles.eyebrow}>{t('welcome.eyebrow')}</p>
        <p className={styles.brand}>Juan Croppi</p>
        <p className={styles.subtitle}>{t('loader.subtitle')}</p>

        <div className={styles.track} aria-hidden="true">
          <div className={styles.fill} style={{ width: `${clamped}%` }} />
        </div>

        <p className={styles.percent}>
          {t('loader.loading')} {clamped}%
        </p>
      </div>
    </div>
  );
}
