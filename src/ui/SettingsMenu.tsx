import { useState } from 'react';
import { useAppViewStore } from '../state/appViewStore';
import { useDiagnosticsStore } from '../state/diagnosticsStore';
import {
  GRAPHICS_QUALITY_KEYS,
  MUSIC_VOLUME_DEFAULT,
  resolveEffectiveQuality,
  SENSITIVITY_LIMITS,
  type GraphicsQuality,
  useSettingsStore,
} from '../state/settingsStore';
import { useI18n } from '../i18n/useI18n';
import styles from './SettingsMenu.module.css';

/**
 * Botón y panel desplegable de ajustes del usuario.
 * Permite sensibilidad de cámara, calidad gráfica y música, y volver al inicio.
 */
export function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const setView = useAppViewStore((s) => s.setView);
  const { t } = useI18n();
  const touchCapable = useDiagnosticsStore((s) => s.device.touchCapable);
  const mouseSensitivity = useSettingsStore((s) => s.mouseSensitivity);
  const graphicsQuality = useSettingsStore((s) => s.graphicsQuality);
  const musicVolume = useSettingsStore((s) => s.musicVolume);
  const setMouseSensitivity = useSettingsStore((s) => s.setMouseSensitivity);
  const setGraphicsQuality = useSettingsStore((s) => s.setGraphicsQuality);
  const setMusicVolume = useSettingsStore((s) => s.setMusicVolume);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  const effectiveQuality = resolveEffectiveQuality(graphicsQuality, touchCapable);
  const multiplier = mouseSensitivity / SENSITIVITY_LIMITS.default;
  const isDefault =
    Math.abs(mouseSensitivity - SENSITIVITY_LIMITS.default) < 1e-6 &&
    graphicsQuality === null &&
    Math.abs(musicVolume - MUSIC_VOLUME_DEFAULT) < 1e-6;

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={styles.toggle}
        aria-label={t('settings.label')}
        title={t('settings.label')}
        aria-expanded={open}
        aria-controls="settings-panel"
        onClick={() => setOpen((v) => !v)}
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
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      </button>

      {open && (
        <section id="settings-panel" className={styles.panel} aria-label={t('settings.label')}>
          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label htmlFor="camera-sensitivity">{t('settings.sensitivity')}</label>
              <span className={styles.value}>{multiplier.toFixed(2)}×</span>
            </div>
            <input
              id="camera-sensitivity"
              className={styles.slider}
              type="range"
              min={SENSITIVITY_LIMITS.min}
              max={SENSITIVITY_LIMITS.max}
              step={SENSITIVITY_LIMITS.step}
              value={mouseSensitivity}
              onChange={(e) => setMouseSensitivity(Number.parseFloat(e.target.value))}
            />
            <div className={styles.scaleHints}>
              <span>{t('settings.sensLow')}</span>
              <span>{t('settings.sensNormal')}</span>
              <span>{t('settings.sensHigh')}</span>
            </div>
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <span>{t('settings.quality')}</span>
              <span className={styles.value}>{t(GRAPHICS_QUALITY_KEYS[effectiveQuality])}</span>
            </div>
            <div className={styles.qualityGroup} role="group" aria-label={t('settings.quality')}>
              {(['low', 'medium', 'high'] as GraphicsQuality[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  className={`${styles.qualityBtn} ${effectiveQuality === level ? styles.qualityBtnActive : ''}`}
                  aria-pressed={effectiveQuality === level}
                  onClick={() => setGraphicsQuality(level)}
                >
                  {t(GRAPHICS_QUALITY_KEYS[level])}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label htmlFor="music-volume">{t('settings.music')}</label>
              <span className={styles.value}>
                {musicVolume <= 0.001 ? t('settings.musicSilent') : `${Math.round(musicVolume * 100)}%`}
              </span>
            </div>
            <input
              id="music-volume"
              className={styles.slider}
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={musicVolume}
              onChange={(e) => setMusicVolume(Number.parseFloat(e.target.value))}
            />
          </div>

          <div className={styles.footerActions}>
            <button
              type="button"
              className={styles.reset}
              disabled={isDefault}
              onClick={resetSettings}
            >
              {t('settings.reset')}
            </button>
            <button
              type="button"
              className={styles.reset}
              onClick={() => {
                setOpen(false);
                setView('welcome');
              }}
            >
              {t('settings.backHome')}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
