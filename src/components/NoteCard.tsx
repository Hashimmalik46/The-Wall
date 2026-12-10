import { memo } from 'react';
import { Flag, GraduationCap, Pin, Share2 } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { getNoteRotation, NOTE_COLORS } from '../lib/colors';
import { formatRelativeTime, getNoteTagLabel } from '../lib/validation';
import type { Note } from '../types/note';

interface NoteCardProps {
  note: Note;
  isNew?: boolean;
  onReport: (note: Note) => void;
  onReadMore: (note: Note) => void;
  onShare: (note: Note) => void;
}

export const NoteCard = memo(function NoteCard({
  note,
  isNew = false,
  onReport,
  onReadMore,
  onShare,
}: NoteCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const palette = NOTE_COLORS[note.color] ?? NOTE_COLORS.yellow;
  const baseRotation = getNoteRotation(note.id);
  const displayAuthor =
    note.is_anonymous || !note.author_name?.trim()
      ? 'Anonymous'
      : note.author_name.trim();

  const fullDate = new Date(note.created_at).toLocaleString();
  const tagLabel = getNoteTagLabel(note.tag);
  const isLongNote =
    note.content.length > 220 || note.content.split('\n').length > 6;

  return (
    <motion.article
      layout={!prefersReducedMotion}
      initial={
        prefersReducedMotion
          ? false
          : isNew
            ? { opacity: 0, scale: 0.92, y: -12, rotate: baseRotation }
            : { opacity: 0, y: 10, rotate: baseRotation }
      }
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        rotate: prefersReducedMotion ? 0 : baseRotation,
      }}
      whileHover={
        prefersReducedMotion
          ? undefined
          : {
              rotate: 0,
              y: -4,
              scale: 1.015,
              transition: { duration: 0.18, ease: 'easeOut' },
            }
      }
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`sticky-paper group relative mb-5 break-inside-avoid rounded-[4px] border px-5 pt-6 pb-4 transition-shadow duration-200 hover:z-10 hover:shadow-lg ${palette.bg} ${palette.border} ${palette.ink}`}
    >
      {/* Subtle masking tape detail */}
      <span
        aria-hidden="true"
        className="note-tape pointer-events-none absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-1 rounded-[1px]"
      />

      {(note.is_pinned || note.is_faculty || tagLabel) && (
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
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
      )}

      {note.is_faculty && note.image_url && (
        <button
          type="button"
          onClick={() => onReadMore(note)}
          className="mb-3 block w-full cursor-pointer overflow-hidden rounded-[2px] border border-black/10 bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C2825]"
        >
          <img
            src={note.image_url}
            alt={`Handwritten note by ${displayAuthor}`}
            loading="lazy"
            className="max-h-64 w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
          />
          <span className={`block py-1 text-center text-[11px] font-medium ${palette.muted}`}>
            Tap to view full note
          </span>
        </button>
      )}

      {note.content && (
        <p
          className={`font-hand whitespace-pre-wrap break-words text-[19px] leading-[1.45] sm:text-[20px] ${
            isLongNote ? 'line-clamp-6' : ''
          }`}
        >
          {note.content}
        </p>
      )}

      {isLongNote && (
        <button
          type="button"
          onClick={() => onReadMore(note)}
          className={`mt-1.5 cursor-pointer text-xs font-semibold underline underline-offset-2 hover:opacity-80 ${palette.muted}`}
        >
          Read more
        </button>
      )}

      <footer className="mt-5 flex items-end justify-between gap-2 border-t border-black/8 pt-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold tracking-tight">
            — {displayAuthor}
          </p>
          <time
            dateTime={note.created_at}
            title={fullDate}
            className={`mt-0.5 block text-[11px] ${palette.muted}`}
          >
            {formatRelativeTime(note.created_at)}
          </time>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => onShare(note)}
            aria-label={`Share note by ${displayAuthor}`}
            title="Share note"
            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm opacity-60 transition-opacity hover:bg-black/6 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2C2825] ${palette.muted}`}
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onReport(note)}
            aria-label={`Report note by ${displayAuthor}`}
            title="Report note"
            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm opacity-60 transition-opacity hover:bg-black/6 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2C2825] ${palette.muted}`}
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </motion.article>
  );
});
