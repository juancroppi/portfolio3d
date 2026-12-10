import { create } from 'zustand';

const STORAGE_KEY = 'portfolio-world.character.v2';

export const CAPE_PALETTE = [
  { id: 'sky', label: 'Celeste', hex: '#3eaee6' },
  { id: 'blue', label: 'Azul', hex: '#2563eb' },
  { id: 'crimson', label: 'Rojo', hex: '#dc2626' },
  { id: 'orange', label: 'Naranja', hex: '#ea580c' },
  { id: 'gold', label: 'Dorado', hex: '#eab308' },
  { id: 'emerald', label: 'Verde', hex: '#16a34a' },
  { id: 'violet', label: 'Violeta', hex: '#7c3aed' },
  { id: 'pink', label: 'Rosa', hex: '#ec4899' },
  { id: 'white', label: 'Blanco', hex: '#f4f4f5' },
  { id: 'charcoal', label: 'Negro', hex: '#27272a' },
] as const;

export const OUTFIT_PALETTE = [
  { id: 'original', label: 'Verde original', hex: 'original', swatch: '#2d6a4f' },
  { id: 'sky', label: 'Celeste', hex: '#38bdf8', swatch: '#38bdf8' },
  { id: 'blue', label: 'Azul', hex: '#2563eb', swatch: '#2563eb' },
  { id: 'red', label: 'Rojo', hex: '#dc2626', swatch: '#dc2626' },
  { id: 'orange', label: 'Naranja', hex: '#ea580c', swatch: '#ea580c' },
  { id: 'gold', label: 'Dorado', hex: '#eab308', swatch: '#eab308' },
  { id: 'violet', label: 'Violeta', hex: '#7c3aed', swatch: '#7c3aed' },
  { id: 'pink', label: 'Rosa', hex: '#ec4899', swatch: '#ec4899' },
  { id: 'white', label: 'Blanco', hex: '#f4f4f5', swatch: '#f4f4f5' },
  { id: 'charcoal', label: 'Negro', hex: '#27272a', swatch: '#27272a' },
] as const;

export interface CharacterCustomization {
  capeColor: string;
  outfitTint: string;
  showCape: boolean;
}

const DEFAULT_CUSTOMIZATION: CharacterCustomization = {
  capeColor: '#3eaee6',
  outfitTint: 'original',
  showCape: true,
};

function loadInitial(): CharacterCustomization {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOMIZATION;
    const parsed = JSON.parse(raw) as Partial<CharacterCustomization>;
    return {
      capeColor: typeof parsed.capeColor === 'string' ? parsed.capeColor : DEFAULT_CUSTOMIZATION.capeColor,
      outfitTint: typeof parsed.outfitTint === 'string' ? parsed.outfitTint : DEFAULT_CUSTOMIZATION.outfitTint,
      showCape: typeof parsed.showCape === 'boolean' ? parsed.showCape : DEFAULT_CUSTOMIZATION.showCape,
    };
  } catch {
    return DEFAULT_CUSTOMIZATION;
  }
}

function save(data: CharacterCustomization): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignorar errores de cuota o modo privado
  }
}

interface CharacterStore extends CharacterCustomization {
  setCapeColor: (hex: string) => void;
  setOutfitTint: (hex: string) => void;
  setShowCape: (show: boolean) => void;
  resetCustomization: () => void;
}

const initial = typeof window !== 'undefined' ? loadInitial() : DEFAULT_CUSTOMIZATION;

export const useCharacterStore = create<CharacterStore>((set, get) => ({
  ...initial,
  setCapeColor: (capeColor) => {
    set({ capeColor });
    save({ capeColor, outfitTint: get().outfitTint, showCape: get().showCape });
  },
  setOutfitTint: (outfitTint) => {
    set({ outfitTint });
    save({ capeColor: get().capeColor, outfitTint, showCape: get().showCape });
  },
  setShowCape: (showCape) => {
    set({ showCape });
    save({ capeColor: get().capeColor, outfitTint: get().outfitTint, showCape });
  },
  resetCustomization: () => {
    set(DEFAULT_CUSTOMIZATION);
    save(DEFAULT_CUSTOMIZATION);
  },
}));
