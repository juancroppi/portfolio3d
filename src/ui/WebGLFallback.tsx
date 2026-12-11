import { useI18n } from '../i18n/useI18n';
import { LanguageSwitch } from './LanguageSwitch';
import styles from './WebGLFallback.module.css';

/** Secciones de ejemplo de la navegación alternativa (placeholder hasta la versión final). */
const PLACEHOLDER_SECTION_KEYS = [
  'fallback.section1',
  'fallback.section2',
  'fallback.section3',
  'fallback.section4',
  'fallback.section5',
] as const;

interface WebGLFallbackProps {
  /** `'no-context'`, `'engine'` (fallo del motor 3D) o un mensaje del navegador. */
  reason?: string;
}

/**
 * Alternativa cuando WebGL no está disponible o falla al inicializarse.
 * Muestra una navegación convencional (placeholder en esta tarea).
 */
export function WebGLFallback({ reason }: WebGLFallbackProps) {
  const { t } = useI18n();

  const reasonText =
    reason === 'no-context'
      ? t('fallback.reasonNoContext')
      : reason === 'engine'
        ? t('fallback.reasonEngine')
        : reason;

  return (
    <section className={styles.fallback} aria-labelledby="fallback-title">
      <LanguageSwitch />
      <h1 id="fallback-title" className={styles.title}>{t('fallback.title')}</h1>
      <p className={styles.text}>
        {t('fallback.text', { reason: reasonText ? ` (${reasonText})` : '' })}
      </p>
      <nav aria-label={t('fallback.nav')}>
        <ul className={styles.list}>
          {PLACEHOLDER_SECTION_KEYS.map((key) => (
            <li key={key}>
              <span className={styles.item}>{t(key)}</span>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
