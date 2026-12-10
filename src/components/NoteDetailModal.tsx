import { useEffect } from 'react';
import { Flag, GraduationCap, Pin, Share2, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { NOTE_COLORS } from '../lib/colors';
import { formatRelativeTime, getNoteTagLabel } from '../lib/validation';
import type { Note } from '../types/note';

interface NoteDetailModalProps {
  note: Note | null;
  onClose: () => void;
  onReport: (note: Note) => void;
  onShare: (note: Note) => void;
}

export function NoteDetailModal({
  note,
  onClose,
  onReport,
  onShare,
}: NoteDetailModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!note) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [note, onClose]);

  const palette = note ? NOTE_COLORS[note.color] ?? NOTE_COLORS.yellow : NOTE_COLORS.yellow;
  const displayAuthor =
    note && !note.is_anonymous && note.author_name?.trim()
      ? note.author_name.trim()
      : 'Anonymous';
  const tagLabel = note ? getNoteTagLabel(note.tag) : null;

  return (
    <AnimatePresence>
      {note && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Full note by ${displayAuthor}`}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2C2825]/45"
          />

          <motion.article
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`sticky-paper relative z-10 w-full max-w-lg rounded-[4px] border px-6 pt-7 pb-5 shadow-xl sm:px-8 sm:pt-8 sm:pb-6 ${palette.bg} ${palette.border} ${palette.ink}`}
          >
            <span
              aria-hidden="true"
              className="note-tape pointer-events-none absolute -top-2 left-1/2 h-4 w-16 -translate-x-1/2 -rotate-1 rounded-[1px]"
            />

            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {note.is_pinned && (
                  <span
                    title="Pinned"
                    aria-label="Pinned"
                    className="inline-flex h-5 w-5 items-center justify-center rounded-sm bg-[#2C2825]/10 text-[#2C2825]"
                  >
                    <Pin className="h-3 w-3" aria-hidden="true" />
                  </span>
                )}
                {note.is_faculty && (
                  <span className="inline-flex items-center gap-1 rounded-sm bg-[#2C2825]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2C2825]">
                    <GraduationCap className="h-3 w-3" aria-hidden="true" />
                    Faculty
                  </span>
                )}
                {tagLabel && (
                  <span className="inline-block rounded-sm bg-black/6 px-2 py-0.5 text-[11px] font-medium text-[#4A433D]">
                    #{tagLabel.toLowerCase()}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close note"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-black/60 hover:bg-black/6 hover:text-black"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
              {note.is_faculty && note.image_url && (
                <div className="overflow-hidden rounded-[2px] border border-black/10 bg-white/70">
                  <img
                    src={note.image_url}
                    alt={`Handwritten note by ${displayAuthor}`}
                    className="max-h-[56vh] w-full object-contain"
                  />
                </div>
              )}
              {note.content && (
                <p className="font-hand whitespace-pre-wrap break-words text-[20px] leading-[1.5] sm:text-[21px]">
                  {note.content}
                </p>
              )}
            </div>

            <footer className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-black/10 pt-3.5">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold tracking-tight">
                  — {displayAuthor}
                </p>
                <time
                  dateTime={note.created_at}
                  title={new Date(note.created_at).toLocaleString()}
                  className={`mt-0.5 block text-[11px] ${palette.muted}`}
                >
                  {formatRelativeTime(note.created_at)}
                </time>
              </div>

              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onShare(note)}
                  aria-label={`Share note by ${displayAuthor}`}
                  title="Share note"
                  className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-sm opacity-75 transition-opacity hover:bg-black/6 hover:opacity-100 ${palette.muted}`}
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onReport(note)}
                  aria-label={`Report note by ${displayAuthor}`}
                  title="Report note"
                  className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-sm opacity-70 transition-opacity hover:bg-black/6 hover:opacity-100 ${palette.muted}`}
                >
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </footer>
          </motion.article>
        </div>
      )}
    </AnimatePresence>
  );
}
