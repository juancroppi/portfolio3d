import { useEffect, useRef } from 'react';
import { getObjectText } from '../data/profileData';
import {
  getNextTourObject,
  SECTOR_LABEL_KEYS,
  TOUR_ORDER,
} from '../interactions/interactionRegistry';
import { useI18n } from '../i18n/useI18n';
import { liveNavPose, useInteractionStore } from '../state/interactionStore';
import styles from './TourCompass.module.css';

/**
 * Indicador discreto del recorrido sugerido en la esquina superior izquierda.
 * Muestra el progreso (X/7), la próxima parada recomendada y una flecha brújula
 * que rota en tiempo real apuntando hacia ese objeto respecto a la cámara.
 */
export function TourCompass() {
  const visitedObjectIds = useInteractionStore((s) => s.visitedObjectIds);
  const modalOpen = useInteractionStore((s) => s.openContentId !== null);
  const { language, t } = useI18n();
  const arrowRef = useRef<HTMLSpanElement>(null);

  const nextObj = getNextTourObject(visitedObjectIds);
  const nextText = nextObj ? getObjectText(nextObj.id, language) : null;
  const total = TOUR_ORDER.length;
  const visitedCount = visitedObjectIds.length;

  useEffect(() => {
    if (!nextObj) return;
    let rafId = 0;

    const updateArrow = () => {
      const el = arrowRef.current;
      if (el) {
        const dx = nextObj.position.x - liveNavPose.x;
        const dz = nextObj.position.z - liveNavPose.z;
        // Dirección hacia el objetivo en el plano XZ relativo al frente de la cámara
        const targetAngle = Math.atan2(dx, dz);
        const relAngle = liveNavPose.cameraYaw - targetAngle;
        const deg = (relAngle * 180) / Math.PI;
        el.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      }
      rafId = window.requestAnimationFrame(updateArrow);
    };

    rafId = window.requestAnimationFrame(updateArrow);
    return () => window.cancelAnimationFrame(rafId);
  }, [nextObj]);

  if (modalOpen) return null;

  return (
    <div className={styles.pill} aria-label={t('tour.aria')}>
      <span className={styles.progress}>
        {visitedCount}/{total}
      </span>
      {nextObj && nextText ? (
        <>
          <span className={styles.arrowWrap} aria-hidden="true">
            <span ref={arrowRef} className={styles.arrow}>
              ↑
            </span>
          </span>
          <div className={styles.text}>
            <span className={styles.label}>
              {t('tour.next')} <strong>{nextText.name}</strong>
            </span>
            <span className={styles.sector}>{t(SECTOR_LABEL_KEYS[nextObj.sector])}</span>
          </div>
        </>
      ) : (
        <div className={styles.text}>
          <span className={styles.label}>
            <strong>{t('tour.complete')}</strong>
          </span>
          <span className={styles.sector}>{t('tour.exploreFreely')}</span>
        </div>
      )}
    </div>
  );
}
