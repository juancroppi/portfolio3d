import { Color, MeshStandardMaterial } from 'three';

/**
 * Paleta compartida de materiales Low Poly para todo el mundo.
 *
 * Unifica los modelos externos (Kenney Nature Kit CC0) con los elementos procedurales
 * (puente, muelle, mirador, montañas, agua) para garantizar coherencia artística y
 * reutilizar instancias de material (menos cambios de estado en GPU).
 */

function flatMat(hex: string, roughness = 0.86, metalness = 0.0): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: new Color(hex),
    roughness,
    metalness,
    flatShading: true,
  });
}

/** Materiales compartidos por nombre de material de los GLB de Kenney Nature Kit. */
export const NATURE_MATERIALS: Record<string, MeshStandardMaterial> = {
  leafsGreen: flatMat('#4fa84b', 0.88),
  leafsDark: flatMat('#2f7848', 0.88),
  leafsFall: flatMat('#e3923b', 0.86),
  grass: flatMat('#5db54c', 0.9),
  woodBark: flatMat('#7c5236', 0.92),
  woodBarkDark: flatMat('#5a3b28', 0.92),
  woodBirch: flatMat('#d9cfc0', 0.88),
  woodInner: flatMat('#d5a978', 0.88),
  dirt: flatMat('#8a725c', 0.92),
  stone: flatMat('#95a0a8', 0.86),
  stoneDark: flatMat('#6d7780', 0.88),
  colorRed: flatMat('#e0565b', 0.78),
  colorYellow: flatMat('#f5c94c', 0.78),
  colorPurple: flatMat('#9b72cf', 0.78),
  _defaultMat: flatMat('#f2eadf', 0.85),
};

/** Materiales compartidos para estructuras de madera (puente, muelle, mirador) y montañas. */
export const STRUCTURE_MATERIALS = {
  plankLight: flatMat('#b37a4c', 0.86),
  plankDark: flatMat('#8f5d38', 0.88),
  post: flatMat('#6c4529', 0.9),
  rail: flatMat('#9e6b42', 0.86),
  stonePlinth: flatMat('#89949c', 0.88),
  ember: new MeshStandardMaterial({
    color: new Color('#ff7b33'),
    emissive: new Color('#ff5511'),
    emissiveIntensity: 0.55,
    roughness: 0.7,
    flatShading: true,
  }),
};

/** Resuelve el material estilizado correspondiente a un material del GLB. */
export function resolveNatureMaterial(name: string): MeshStandardMaterial {
  return NATURE_MATERIALS[name] ?? NATURE_MATERIALS._defaultMat;
}
