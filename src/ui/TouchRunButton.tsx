import { useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useI18n } from '../i18n/useI18n';
import { useInputStore } from '../state/inputStore';
import styles from './TouchControls.module.css';

/** Botón para mantener pulsado y correr (equivale a Shift). */
export function TouchRunButton() {
  const [held, setHeld] = useState(false);
  const { t } = useI18n();

  const press = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setHeld(true);
    useInputStore.getState().setTouchRun(true);
    useInputStore.getState().setInputMode('touch');
  };

  const release = () => {
    setHeld(false);
    useInputStore.getState().setTouchRun(false);
  };

  return (
    <button
      type="button"
      className={`${styles.runButton} ${held ? styles.runButtonHeld : ''}`}
      aria-pressed={held}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(event) => event.preventDefault()}
    >
      {t('touch.run')}
    </button>
  );
}
