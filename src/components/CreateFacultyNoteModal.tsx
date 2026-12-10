import { useEffect, useState } from 'react';
import { GraduationCap, ImagePlus, Loader2, X } from 'lucide-react';
import { getFunctionUrl } from '../lib/supabase';
import type { Note, NoteColor } from '../types/note';
import { ColorPicker } from './ColorPicker';

interface CreateFacultyNoteModalProps {
  isOpen: boolean;
  accessToken: string;
  onClose: () => void;
  onCreated: (note: Note) => void;
}

const MAX_DIMENSION = 1400;

async function compressImageToDataUrl(
  file: File,
): Promise<{ dataUrl: string; mimeType: 'image/webp' | 'image/jpeg' }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not read image file.'));
      image.src = objectUrl;
    });

    let { width, height } = img;
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      if (width >= height) {
        height = Math.round((height * MAX_DIMENSION) / width);
        width = MAX_DIMENSION;
      } else {
        width = Math.round((width * MAX_DIMENSION) / height);
        height = MAX_DIMENSION;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not supported.');
    ctx.drawImage(img, 0, 0, width, height);

    const webpUrl = canvas.toDataURL('image/webp', 0.85);
    if (webpUrl.startsWith('data:image/webp')) {
      return { dataUrl: webpUrl, mimeType: 'image/webp' };
    }
    return {
      dataUrl: canvas.toDataURL('image/jpeg', 0.85),
      mimeType: 'image/jpeg',
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function CreateFacultyNoteModal({
  isOpen,
  accessToken,
  onClose,
  onCreated,
}: CreateFacultyNoteModalProps) {
  const [facultyName, setFacultyName] = useState('');
  const [caption, setCaption] = useState('');
  const [color, setColor] = useState<NoteColor>('yellow');
  const [isPinned, setIsPinned] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<'image/webp' | 'image/jpeg'>('image/webp');
  const [processingImage, setProcessingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setProcessingImage(true);
    try {
      const result = await compressImageToDataUrl(file);
      setPreviewUrl(result.dataUrl);
      setMimeType(result.mimeType);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setProcessingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || processingImage) return;

    const trimmedName = facultyName.trim();
    if (!trimmedName) {
      setError('Please enter the faculty member’s name.');
      return;
    }
    if (!previewUrl) {
      setError('Please upload a photo of the handwritten note.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
      const res = await fetch(getFunctionUrl('moderate-note'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: anonKey,
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          action: 'create_faculty',
          facultyName: trimmedName,
          caption: caption.trim(),
          color,
          isPinned,
          imageBase64: previewUrl,
          mimeType,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        note?: Note;
        error?: string;
      };

      if (!res.ok || !data.note) {
        throw new Error(data.error ?? 'Failed to publish faculty note.');
      }

      onCreated(data.note);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="faculty-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#2C2825]/45"
        onClick={() => {
          if (!submitting) onClose();
        }}
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-[#2C2825]/15 bg-[#FAF6EE] p-5 shadow-xl sm:p-6">
        <div className="flex items-center justify-between border-b border-[#2C2825]/10 pb-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-[#6E655E]" aria-hidden="true" />
            <h2 id="faculty-modal-title" className="text-base font-bold text-[#2C2825]">
              Post Faculty Handwritten Note
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#6E655E] hover:bg-[#2C2825]/8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#4A433D]">
              Handwritten note photo
            </label>
            <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#2C2825]/25 bg-white p-4 text-center transition-colors hover:bg-[#FFFDF8]">
              {processingImage ? (
                <Loader2 className="h-6 w-6 animate-spin text-[#6E655E]" />
              ) : previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="max-h-52 rounded-[2px] object-contain"
                />
              ) : (
                <>
                  <ImagePlus className="h-6 w-6 text-[#6E655E]" />
                  <span className="mt-1.5 text-xs font-medium text-[#4A433D]">
                    Click to choose photo (JPEG, PNG, WebP)
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#6E655E]">
                    Automatically resized for fast mobile loading
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void handleFileChange(e)}
                className="sr-only"
              />
            </label>
          </div>

          <div>
            <label
              htmlFor="faculty-name"
              className="block text-xs font-semibold text-[#4A433D]"
            >
              Faculty name
            </label>
            <input
              id="faculty-name"
              type="text"
              required
              maxLength={60}
              value={facultyName}
              onChange={(e) => setFacultyName(e.target.value)}
              placeholder="e.g. Prof. Sharma"
              className="mt-1 w-full rounded-md border border-[#2C2825]/20 bg-white px-3 py-2 text-sm focus:border-[#2C2825] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="faculty-caption"
              className="block text-xs font-semibold text-[#4A433D]"
            >
              Short caption <span className="font-normal text-[#6E655E]">(optional)</span>
            </label>
            <textarea
              id="faculty-caption"
              rows={2}
              maxLength={500}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Optional note or department…"
              className="mt-1 w-full rounded-md border border-[#2C2825]/20 bg-white px-3 py-2 text-sm focus:border-[#2C2825] focus:outline-none"
            />
          </div>

          <ColorPicker value={color} onChange={setColor} />

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#4A433D]">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="accent-[#2C2825]"
            />
            <span>Pin to top of Faculty Notes</span>
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-red-800/20 bg-red-50 px-3 py-2 text-xs text-red-800"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-[#2C2825]/10 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="min-h-[40px] cursor-pointer rounded-md border border-[#2C2825]/20 bg-white px-4 py-2 text-sm font-medium text-[#4A433D]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || processingImage}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md bg-[#2C2825] px-4 py-2 text-sm font-semibold text-[#FAF6EE] hover:bg-[#3B3632] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Uploading…</span>
                </>
              ) : (
                <span>Publish Faculty Note</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
