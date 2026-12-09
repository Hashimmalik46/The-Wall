import { useEffect, useState } from 'react';
import { Flag, Loader2, X } from 'lucide-react';
import { getFunctionUrl, isSupabaseConfigured } from '../lib/supabase';
import { MAX_REPORT_DETAILS_LENGTH, REPORT_REASONS } from '../lib/validation';
import type { Note, ReportReason } from '../types/note';

interface ReportModalProps {
  note: Note | null;
  onClose: () => void;
  onSubmitted: () => void;
}

export function ReportModal({ note, onClose, onSubmitted }: ReportModalProps) {
  const [reason, setReason] = useState<ReportReason>('inappropriate');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!note) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [note, isSubmitting, onClose]);

  if (!note) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!isSupabaseConfigured) {
      setError('Supabase is not configured yet.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
      const res = await fetch(getFunctionUrl('report-note'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
        },
        body: JSON.stringify({
          note_id: note.id,
          reason,
          details: details.trim() || null,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to submit report.');
      }

      onSubmitted();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit report right now.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#2C2825]/45"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
      />

      <div className="relative z-10 w-full max-w-md rounded-lg border border-[#2C2825]/15 bg-[#FAF6EE] p-5 shadow-xl sm:p-6">
        <div className="flex items-center justify-between border-b border-[#2C2825]/10 pb-3">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-[#6E655E]" aria-hidden="true" />
            <h2 id="report-modal-title" className="text-base font-bold text-[#2C2825]">
              Report note
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close report dialog"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#6E655E] hover:bg-[#2C2825]/8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <fieldset>
            <legend className="text-xs font-semibold text-[#4A433D]">
              Why are you reporting this note?
            </legend>
            <div className="mt-2 space-y-2">
              {REPORT_REASONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex cursor-pointer items-center gap-2.5 rounded-md border border-[#2C2825]/12 bg-white px-3 py-2 text-sm text-[#2C2825] hover:bg-[#FAF6EE]"
                >
                  <input
                    type="radio"
                    name="report-reason"
                    value={opt.value}
                    checked={reason === opt.value}
                    onChange={() => setReason(opt.value)}
                    className="accent-[#2C2825]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="report-details"
              className="block text-xs font-semibold text-[#4A433D]"
            >
              Additional context (optional)
            </label>
            <textarea
              id="report-details"
              rows={2}
              maxLength={MAX_REPORT_DETAILS_LENGTH}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Anything moderators should know…"
              className="mt-1.5 w-full rounded-md border border-[#2C2825]/20 bg-white px-3 py-2 text-sm text-[#2C2825] placeholder:text-[#6E655E]/70 focus:border-[#2C2825] focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-red-800/20 bg-red-50 px-3 py-2 text-xs text-red-800"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-h-[40px] cursor-pointer rounded-md border border-[#2C2825]/20 bg-white px-4 py-2 text-sm font-medium text-[#4A433D]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md bg-[#2C2825] px-4 py-2 text-sm font-semibold text-[#FAF6EE] hover:bg-[#3B3632] disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Sending…</span>
                </>
              ) : (
                <span>Submit report</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
