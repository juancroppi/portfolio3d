import { useI18n } from '../i18n/useI18n';
import styles from './LanguageButton.module.css';

interface LanguageButtonProps {
  /** 'hud' / 'welcome' = flotante; 'inline' = en barra (vista Pro). */
  placement?: 'hud' | 'welcome' | 'inline';
  className?: string;
}

/**
 * Botón de idioma (ES / EN). Un clic alterna entre español e inglés.
 */
export function LanguageButton({ placement = 'hud', className }: LanguageButtonProps) {
  const { language, setLanguage, t } = useI18n();
  const nextLanguage = language === 'es' ? 'en' : 'es';
  const currentCode = language.toUpperCase();
  const placementClass =
    placement === 'welcome' ? styles.welcome : placement === 'inline' ? styles.inline : styles.hud;

  return (
    <button
      type="button"
      className={`${styles.button} ${placementClass}${className ? ` ${className}` : ''}`}
      aria-label={`${t('settings.language')}: ${currentCode}`}
      title={`${t('settings.language')} (ES / EN)`}
      onClick={() => setLanguage(nextLanguage)}
    >
      {currentCode}
    </button>
  );
}
