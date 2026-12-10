import { useState } from 'react';
import { useAppViewStore } from '../state/appViewStore';
import { SENSITIVITY_LIMITS, useSettingsStore } from '../state/settingsStore';
import styles from './SettingsMenu.module.css';

/**
 * Botón y panel desplegable de ajustes del usuario.
 * Por ahora permite ajustar la sensibilidad de la cámara con mouse y volver al inicio.
 */
export function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const setView = useAppViewStore((s) => s.setView);
  const mouseSensitivity = useSettingsStore((s) => s.mouseSensitivity);
  const setMouseSensitivity = useSettingsStore((s) => s.setMouseSensitivity);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  const multiplier = mouseSensitivity / SENSITIVITY_LIMITS.default;
  const isDefault = Math.abs(mouseSensitivity - SENSITIVITY_LIMITS.default) < 1e-6;

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={styles.toggle}
        aria-label="Ajustes"
        title="Ajustes"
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
        <section id="settings-panel" className={styles.panel} aria-label="Ajustes">
          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label htmlFor="camera-sensitivity">Sensibilidad de cámara</label>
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
              <span>Baja</span>
              <span>Normal</span>
              <span>Alta</span>
            </div>
          </div>

          <button
            type="button"
            className={styles.reset}
            disabled={isDefault}
            onClick={resetSettings}
          >
            Restablecer
          </button>

          <button
            type="button"
            className={styles.reset}
            onClick={() => {
              setOpen(false);
              setView('welcome');
            }}
          >
            Volver al inicio
          </button>
        </section>
      )}
    </div>
  );
}
