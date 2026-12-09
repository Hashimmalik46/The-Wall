import type { NoteColor } from '../types/note';

export interface NoteColorStyle {
  id: NoteColor;
  label: string;
  bg: string;
  border: string;
  swatch: string;
  ink: string;
  muted: string;
}

export const NOTE_COLORS: Record<NoteColor, NoteColorStyle> = {
  yellow: {
    id: 'yellow',
    label: 'Pastel Yellow',
    bg: 'bg-[#FFF5B8]',
    border: 'border-[#EFE08B]',
    swatch: '#FFF5B8',
    ink: 'text-[#2D2922]',
    muted: 'text-[#6A604B]',
  },
  pink: {
    id: 'pink',
    label: 'Pastel Pink',
    bg: 'bg-[#FFDCE8]',
    border: 'border-[#F2BDCE]',
    swatch: '#FFDCE8',
    ink: 'text-[#2E2428]',
    muted: 'text-[#735661]',
  },
  blue: {
    id: 'blue',
    label: 'Pastel Blue',
    bg: 'bg-[#DCEEFF]',
    border: 'border-[#B9D8F5]',
    swatch: '#DCEEFF',
    ink: 'text-[#212A33]',
    muted: 'text-[#506478]',
  },
  green: {
    id: 'green',
    label: 'Pastel Green',
    bg: 'bg-[#DCF5E2]',
    border: 'border-[#B5DFC0]',
    swatch: '#DCF5E2',
    ink: 'text-[#212D24]',
    muted: 'text-[#4F6B56]',
  },
  lavender: {
    id: 'lavender',
    label: 'Pastel Lavender',
    bg: 'bg-[#EAE2FF]',
    border: 'border-[#CEC0F5]',
    swatch: '#EAE2FF',
    ink: 'text-[#282334]',
    muted: 'text-[#5E547A]',
  },
};

/**
 * Deterministic slight rotation (-3 to +3 degrees) based on note ID
 * so cards keep an organic physical wall feel without shifting on re-renders.
 */
export function getNoteRotation(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  const normalized = (Math.abs(hash) % 601) / 100 - 3; // -3.00 to +3.00
  return Math.round(normalized * 10) / 10;
}
