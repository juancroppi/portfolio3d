import { useState } from 'react';
import { useAppViewStore } from '../state/appViewStore';
import { SENSITIVITY_LIMITS, useSettingsStore } from '../state/settingsStore';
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
  const [settingsOpen, setSettingsOpen] = useState(false);

  const mouseSensitivity = useSettingsStore((s) => s.mouseSensitivity);
  const setMouseSensitivity = useSettingsStore((s) => s.setMouseSensitivity);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  const multiplier = mouseSensitivity / SENSITIVITY_LIMITS.default;
  const isDefault = Math.abs(mouseSensitivity - SENSITIVITY_LIMITS.default) < 1e-6;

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
      <div className={styles.inner}>
        <header className={styles.hero}>
          <p className={styles.eyebrow}>Portfolio personal de</p>
          <h1 id="welcome-title" className={styles.title}>
            Juan Croppi
          </h1>
          <p className={styles.tagline}>Explorá el mundo o consultá el resumen técnico</p>
        </header>

        <nav className={styles.menu} aria-label="Menú principal">
          <button
            type="button"
            className={styles.playBtn}
            disabled={!webglSupported}
            onClick={handlePlay}
          >
            <span className={styles.playIcon} aria-hidden="true">
              ▶
            </span>
            Jugar
          </button>

          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setView('portfolio')}
          >
            Ver detalle técnico
          </button>

          <button
            type="button"
            className={styles.menuBtn}
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((v) => !v)}
          >
            Ajustes {settingsOpen ? '▾' : '▸'}
          </button>
        </nav>

        {settingsOpen && (
          <div className={styles.settingsBox}>
            <div className={styles.settingRow}>
              <label htmlFor="welcome-sensitivity">Sensibilidad de cámara</label>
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
            <div className={styles.settingFooter}>
              <span>Baja · Normal · Alta</span>
              <button
                type="button"
                className={styles.resetLink}
                disabled={isDefault}
                onClick={resetSettings}
              >
                Restablecer
              </button>
            </div>
          </div>
        )}

        <p className={styles.deviceNotice}>
          ★ Mejor experiencia en PC · también jugable en celular
        </p>
      </div>
    </div>
  );
}
