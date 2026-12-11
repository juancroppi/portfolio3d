import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { JOYSTICK_CONFIG } from '../config/gameConfig';
import { joystickVectorFromPointer } from '../input/joystickMath';
import { useI18n } from '../i18n/useI18n';
import { useInputStore } from '../state/inputStore';
import styles from './TouchControls.module.css';

interface KnobOffset {
  x: number;
  y: number;
}

const CENTER: KnobOffset = { x: 0, y: 0 };

/**
 * Joystick virtual con Pointer Events. Captura el puntero para seguir el dedo
 * aunque salga de la base. Ignora otros dedos mientras uno controla el joystick.
 */
export function TouchJoystick() {
  const baseRef = useRef<HTMLDivElement>(null);
  const activePointerRef = useRef<number | null>(null);
  const [knob, setKnob] = useState<KnobOffset>(CENTER);
  const { t } = useI18n();

  const updateFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const base = baseRef.current;
    if (!base) return;

    const rect = base.getBoundingClientRect();
    const radius = rect.width / 2;
    const vector = joystickVectorFromPointer(
      event.clientX,
      event.clientY,
      rect.left + radius,
      rect.top + radius,
      radius,
      JOYSTICK_CONFIG.deadzone,
    );

    useInputStore.getState().setJoystick(vector);
    setKnob({
      x: vector.x * radius * JOYSTICK_CONFIG.knobTravel,
      // En pantalla, "arriba" es y negativa.
      y: -vector.y * radius * JOYSTICK_CONFIG.knobTravel,
    });
  };

  const release = () => {
    activePointerRef.current = null;
    useInputStore.getState().setJoystick(CENTER);
    setKnob(CENTER);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== null) return;
    activePointerRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    useInputStore.getState().setInputMode('touch');
    updateFromPointer(event);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== activePointerRef.current) return;
    updateFromPointer(event);
  };

  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== activePointerRef.current) return;
    release();
  };

  return (
    <div
      ref={baseRef}
      className={styles.joystick}
      style={{ width: JOYSTICK_CONFIG.size, height: JOYSTICK_CONFIG.size }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onLostPointerCapture={onPointerEnd}
      role="application"
      aria-label={t('touch.joystick')}
    >
      <div
        className={styles.knob}
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}
