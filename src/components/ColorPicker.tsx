import { Check } from 'lucide-react';
import { NOTE_COLORS } from '../lib/colors';
import { ALLOWED_COLORS } from '../lib/validation';
import type { NoteColor } from '../types/note';

interface ColorPickerProps {
  value: NoteColor;
  onChange: (color: NoteColor) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div>
      <span className="block text-xs font-semibold tracking-wide text-[#4A433D]">
        Note colour
      </span>
      <div
        className="mt-2 flex flex-wrap items-center gap-2.5"
        role="radiogroup"
        aria-label="Choose note colour"
      >
        {ALLOWED_COLORS.map((colorKey) => {
          const palette = NOTE_COLORS[colorKey];
          const selected = value === colorKey;
          return (
            <button
              key={colorKey}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={palette.label}
              title={palette.label}
              onClick={() => onChange(colorKey)}
              style={{ backgroundColor: palette.swatch }}
              className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C2825] ${
                selected
                  ? 'scale-110 border-[#2C2825] ring-2 ring-[#2C2825]/20'
                  : 'border-black/15 hover:scale-105'
              }`}
            >
              {selected && (
                <Check className="h-4 w-4 stroke-[2.5] text-[#2C2825]" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
