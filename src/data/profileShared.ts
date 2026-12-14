/**
 * Datos de contacto y de identidad que NO se traducen (son iguales en todos los idiomas).
 * Se reutilizan en `profileData.es.ts`, `profileData.en.ts` y en los metadatos SEO.
 */
export const SHARED_PROFILE = {
  fullName: 'Juan Ignacio Croppi',
  shortName: 'Juan Croppi',
  brandHandle: 'juan.croppi',
  location: 'Alta Gracia, Córdoba, Argentina',
  email: 'juancroppi@hotmail.com',
  phone: '+54 9 (3547) 57-1068',
  linkedinLabel: 'linkedin.com/in/juan-croppi',
  linkedinUrl: 'https://www.linkedin.com/in/juan-croppi',
  githubLabel: 'github.com/juancroppi',
  githubUrl: 'https://github.com/juancroppi',
  whatsappUrl: 'https://wa.me/5493547571068',
  cvUrl: '/cv.pdf',
  cvFilename: 'CV-Juan-Croppi.pdf',
  photoUrl: '/profile.jpg',
} as const;
