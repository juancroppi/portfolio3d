import { LANGUAGE_OPTIONS } from '../i18n/languageStore';
import { useI18n } from '../i18n/useI18n';
import styles from './LanguageSwitch.module.css';

interface LanguageSwitchProps {
  className?: string;
}

/** Selector de idioma ES / EN. Se usa en el menú inicial, en Ajustes, en la vista Pro y en la alternativa sin WebGL. */
export function LanguageSwitch({ className }: LanguageSwitchProps) {
  const { language, setLanguage, t } = useI18n();

  return (
    <div
      className={`${styles.group} ${className ?? ''}`}
      role="group"
      aria-label={t('settings.language')}
    >
      {LANGUAGE_OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          lang={option.id}
          className={`${styles.btn} ${language === option.id ? styles.active : ''}`}
          aria-pressed={language === option.id}
          onClick={() => setLanguage(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
