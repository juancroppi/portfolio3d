import { CanvasTexture, SRGBColorSpace, type Texture } from 'three';

const recoloredTexCache = new Map<string, Texture>();

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = Number.parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Recolorea únicamente los píxeles verdes de la textura del personaje (capucha y túnica)
 * trabajando directamente en espacio sRGB para que el color elegido coincida fielmente,
 * manteniendo intactos el rostro, los ojos, el cinturón y las botas.
 */
export function getRecoloredOutfitTexture(origMap: Texture, targetHex: string): Texture {
  const cached = recoloredTexCache.get(targetHex);
  if (cached) return cached;

  const img = origMap.image as HTMLImageElement | HTMLCanvasElement | ImageBitmap | undefined;
  if (!img || !('width' in img) || !img.width || !img.height) return origMap;

  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return origMap;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  const [tr, tg, tb] = parseHexRgb(targetHex);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // Detecta los tonos verdes de la capucha y la túnica sin tocar piel, ojos ni cuero marrón
    if (g > 35 && g > r * 1.15 && g > b * 1.15) {
      // Mantiene el sombreado relativo suave alrededor de 1.0 sin oscurecer el color elegido
      const shade = Math.min(1.12, Math.max(0.72, 0.72 + (g / 165) * 0.38));
      data[i] = Math.min(255, Math.round(tr * shade));
      data[i + 1] = Math.min(255, Math.round(tg * shade));
      data[i + 2] = Math.min(255, Math.round(tb * shade));
    }
  }

  ctx.putImageData(imageData, 0, 0);
  const nextTex = new CanvasTexture(canvas);
  nextTex.flipY = origMap.flipY;
  nextTex.colorSpace = SRGBColorSpace;
  nextTex.needsUpdate = true;
  recoloredTexCache.set(targetHex, nextTex);
  return nextTex;
}
