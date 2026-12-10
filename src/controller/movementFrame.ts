import type { MovementInput } from '../input/inputMapping';

/**
 * Regla de la cámara al retroceder.
 *
 * Problema: la cámara sigue la orientación del avatar y el avatar gira hacia su velocidad.
 * Si S (retroceder) se interpreta contra la cámara, al girar el avatar la cámara cambia y
 * S cambia de sentido. El resultado es una oscilación que nunca se estabiliza.
 *
 * Solución: mientras S domina la entrada, la cámara NO sigue al avatar. Queda quieta, así que
 * S siempre significa lo mismo. El avatar gira hacia donde camina (hacia la cámara) y al soltar
 * S la cámara da la vuelta hasta quedar detrás de él.
 */

/** Por debajo de esto, la componente hacia atrás no cuenta como entrada hacia atrás. */
const BACKWARD_EPSILON = 0.05;

/** S domina la entrada: retroceder y el componente hacia atrás es el mayor (diagonales incluidas). */
export function isBackwardDominant(input: MovementInput): boolean {
  return input.moveY < -BACKWARD_EPSILON && -input.moveY >= Math.abs(input.moveX);
}

/** La cámara sigue al avatar salvo mientras se retrocede. */
export function cameraFollowsAvatar(input: MovementInput): boolean {
  return !isBackwardDominant(input);
}
