import { useI18n } from '../i18n/useI18n';
import styles from './LanguageButton.module.css';

interface LanguageButtonProps {
  /** 'hud' lo ubica al lado del botón de rendimiento; 'welcome' en la esquina superior derecha del menú inicial. */
  placement?: 'hud' | 'welcome';
}

/**
 * Botón flotante de idioma (ES / EN). Un clic alterna entre español e inglés.
 */
export function LanguageButton({ placement = 'hud' }: LanguageButtonProps) {
  const { language, setLanguage, t } = useI18n();
  const nextLanguage = language === 'es' ? 'en' : 'es';
  const currentCode = language.toUpperCase();

  return (
    <button
      type="button"
      className={`${styles.button} ${placement === 'welcome' ? styles.welcome : styles.hud}`}
      aria-label={`${t('settings.language')}: ${currentCode}`}
      title={`${t('settings.language')} (ES / EN)`}
      onClick={() => setLanguage(nextLanguage)}
    >
      {currentCode}
    </button>
  );
}
