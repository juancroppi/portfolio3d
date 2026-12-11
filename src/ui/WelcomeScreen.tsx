import { useState } from 'react';
import { useAppViewStore } from '../state/appViewStore';
import {
  CAPE_PALETTE,
  OUTFIT_PALETTE,
  useCharacterStore,
} from '../state/characterStore';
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
import { CharacterPreviewWidget } from './CharacterPreviewWidget';
import { LanguageButton } from './LanguageButton';
import styles from './WelcomeScreen.module.css';

interface WelcomeScreenProps {
  /** Si el navegador no soporta WebGL, deshabilita la opción 3D y sugiere el detalle técnico. */
  webglSupported: boolean;
}

/**
 * Pantalla de título estilo juego indie sobre el mundo 3D en vivo.
 * Presenta el portfolio personal de Juan Croppi y las opciones principales.
 */
export function WelcomeScreen({ webglSupported }: WelcomeScreenProps) {
  const setView = useAppViewStore((s) => s.setView);
  const { t } = useI18n();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const touchCapable = useDiagnosticsStore((s) => s.device.touchCapable);
  const mouseSensitivity = useSettingsStore((s) => s.mouseSensitivity);
  const graphicsQuality = useSettingsStore((s) => s.graphicsQuality);
  const musicVolume = useSettingsStore((s) => s.musicVolume);
  const setMouseSensitivity = useSettingsStore((s) => s.setMouseSensitivity);
  const setGraphicsQuality = useSettingsStore((s) => s.setGraphicsQuality);
  const setMusicVolume = useSettingsStore((s) => s.setMusicVolume);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  const effectiveQuality = resolveEffectiveQuality(graphicsQuality, touchCapable);

  const capeColor = useCharacterStore((s) => s.capeColor);
  const outfitTint = useCharacterStore((s) => s.outfitTint);
  const showCape = useCharacterStore((s) => s.showCape);
  const setCapeColor = useCharacterStore((s) => s.setCapeColor);
  const setOutfitTint = useCharacterStore((s) => s.setOutfitTint);
  const setShowCape = useCharacterStore((s) => s.setShowCape);
  const resetCustomization = useCharacterStore((s) => s.resetCustomization);

  const multiplier = mouseSensitivity / SENSITIVITY_LIMITS.default;
  const isDefault =
    Math.abs(mouseSensitivity - SENSITIVITY_LIMITS.default) < 1e-6 &&
    graphicsQuality === null &&
    Math.abs(musicVolume - MUSIC_VOLUME_DEFAULT) < 1e-6;

  const handlePlay = () => {
    const isCoarse =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);
    if (isCoarse && !document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {
        // Algunos navegadores (p. ej. Safari iOS) no soportan Fullscreen API en documentos HTML.
      });
    }
    setView('playing');
  };

  return (
    <div className={styles.screen} role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <LanguageButton placement="welcome" />
      <div className={styles.inner}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>{t('welcome.eyebrow')}</p>
          <h1 id="welcome-title" className={styles.title}>
            Juan Croppi
          </h1>
          <p className={styles.tagline}>{t('welcome.tagline')}</p>
        </header>

        <nav className={styles.menu} aria-label={t('welcome.menu')}>
          <button
            type="button"
            className={styles.playBtn}
            disabled={!webglSupported}
            onClick={handlePlay}
          >
            <span className={styles.playIcon} aria-hidden="true">
              ▶
            </span>
            {t('welcome.play')}
          </button>

          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setView('portfolio')}
          >
            {t('welcome.technical')}
          </button>

          <button
            type="button"
            className={styles.menuBtn}
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((v) => !v)}
          >
            {t('welcome.settings')} {settingsOpen ? '▾' : '▸'}
          </button>
        </nav>

        {settingsOpen && (
          <div className={styles.settingsBox}>
            <div className={styles.settingRow}>
              <label htmlFor="welcome-sensitivity">{t('settings.sensitivity')}</label>
              <span className={styles.settingValue}>{multiplier.toFixed(2)}×</span>
            </div>
            <input
              id="welcome-sensitivity"
              className={styles.slider}
              type="range"
              min={SENSITIVITY_LIMITS.min}
              max={SENSITIVITY_LIMITS.max}
              step={SENSITIVITY_LIMITS.step}
              value={mouseSensitivity}
              onChange={(e) => setMouseSensitivity(Number.parseFloat(e.target.value))}
            />
            <div className={styles.settingRow}>
              <span>{t('settings.quality')}</span>
              <span className={styles.settingValue}>{t(GRAPHICS_QUALITY_KEYS[effectiveQuality])}</span>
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
            <div className={styles.settingRow}>
              <label htmlFor="welcome-music-volume">{t('settings.music')}</label>
              <span className={styles.settingValue}>
                {musicVolume <= 0.001 ? t('settings.musicSilent') : `${Math.round(musicVolume * 100)}%`}
              </span>
            </div>
            <input
              id="welcome-music-volume"
              className={styles.slider}
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={musicVolume}
              onChange={(e) => setMusicVolume(Number.parseFloat(e.target.value))}
            />
            <div className={styles.settingFooter}>
              <span>{t('settings.qualityScale')}</span>
              <button
                type="button"
                className={styles.resetLink}
                disabled={isDefault}
                onClick={resetSettings}
              >
                {t('settings.reset')}
              </button>
            </div>
          </div>
        )}

        <p className={styles.deviceNotice}>{t('welcome.deviceNotice')}</p>
      </div>

      {webglSupported && (
        <aside className={styles.characterDock} aria-label={t('welcome.previewAria')}>
          <div className={styles.previewCard}>
            <div
              className={`${styles.previewCanvas} ${customizeOpen ? styles.previewCanvasExpanded : ''}`}
            >
              <CharacterPreviewWidget />
            </div>
            <button
              type="button"
              className={styles.customizeBtn}
              aria-expanded={customizeOpen}
              onClick={() => setCustomizeOpen((v) => !v)}
            >
              {t('welcome.customize')} {customizeOpen ? '▾' : '▸'}
            </button>
          </div>

          {customizeOpen && (
            <div className={styles.customizePopover} aria-label={t('welcome.customizeAria')}>
              <div className={styles.settingRow}>
                <span>{t('customize.capeColor')}</span>
                <label className={styles.capeToggle}>
                  <input
                    type="checkbox"
                    checked={showCape}
                    onChange={(e) => setShowCape(e.target.checked)}
                  />
                  {t('customize.visible')}
                </label>
              </div>
              <div className={styles.swatches}>
                {CAPE_PALETTE.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={t(c.labelKey)}
                    aria-label={t('customize.capeAria', { color: t(c.labelKey) })}
                    className={`${styles.swatch} ${capeColor === c.hex ? styles.swatchActive : ''}`}
                    style={{ background: c.hex }}
                    onClick={() => setCapeColor(c.hex)}
                  />
                ))}
              </div>

              <div className={styles.settingRow}>
                <span>{t('customize.outfitColor')}</span>
              </div>
              <div className={styles.swatches}>
                {OUTFIT_PALETTE.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={t(c.labelKey)}
                    aria-label={t('customize.outfitAria', { color: t(c.labelKey) })}
                    className={`${styles.swatch} ${outfitTint === c.hex ? styles.swatchActive : ''}`}
                    style={{ background: c.swatch }}
                    onClick={() => setOutfitTint(c.hex)}
                  />
                ))}
              </div>

              <div className={styles.settingFooter}>
                <span>{t('customize.live')}</span>
                <button type="button" className={styles.resetLink} onClick={resetCustomization}>
                  {t('settings.reset')}
                </button>
              </div>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
