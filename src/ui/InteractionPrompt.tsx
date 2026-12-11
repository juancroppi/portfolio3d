import { getInteractiveObjectById } from '../interactions/interactionRegistry';
import { getObjectText } from '../data/profileData';
import { useI18n } from '../i18n/useI18n';
import { useDiagnosticsStore } from '../state/diagnosticsStore';
import { useInputStore } from '../state/inputStore';
import { useInteractionStore } from '../state/interactionStore';
import styles from './InteractionPrompt.module.css';

/**
 * Indicación contextual discreta cuando el personaje está cerca de un objeto interactivo.
 * En PC muestra la tecla [E] (y también permite clic); en táctil muestra un botón
 * ubicado en la zona inferior central sin tapar el joystick ni el botón de correr.
 */
export function InteractionPrompt() {
  const activeObjectId = useInteractionStore((s) => s.activeObjectId);
  const openContentId = useInteractionStore((s) => s.openContentId);
  const activateCurrent = useInteractionStore((s) => s.activateCurrent);
  const touchCapable = useDiagnosticsStore((s) => s.device.touchCapable);
  const inputMode = useInputStore((s) => s.inputMode);
  const { language, t } = useI18n();

  if (!activeObjectId || openContentId !== null) return null;

  const obj = getInteractiveObjectById(activeObjectId);
  const text = obj ? getObjectText(obj.id, language) : null;
  if (!obj || !text) return null;

  const isTouch = touchCapable || inputMode === 'touch';

  return (
    <div
      className={`${styles.container} ${isTouch ? styles.touchPosition : ''}`}
      role="status"
      aria-live="polite"
    >
      <button
        type="button"
        className={styles.card}
        onClick={activateCurrent}
        aria-label={t('interact.aria', { name: text.name })}
      >
        {!isTouch && <span className={styles.keycap}>E</span>}
        <span className={styles.text}>
          <strong className={styles.title}>{text.name}</strong>
          <span className={styles.subtitle}>
            {isTouch ? t('interact.tapToOpen') : text.shortDescription}
          </span>
        </span>
        {isTouch && <span className={styles.touchBadge}>{t('interact.open')}</span>}
      </button>
    </div>
  );
}
