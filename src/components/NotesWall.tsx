import { AlertCircle, GraduationCap, RefreshCw, StickyNote, Wrench } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import type { Note, WallSection } from '../types/note';
import { NoteCard } from './NoteCard';

interface NotesWallProps {
  section: WallSection;
  notes: Note[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  newNoteIds: Set<string>;
  onLoadMore: () => void;
  onRetry: () => void;
  onLeaveNote: () => void;
  onReportNote: (note: Note) => void;
  onReadMoreNote: (note: Note) => void;
  onShareNote: (note: Note) => void;
}

const SKELETON_HEIGHTS = ['h-40', 'h-56', 'h-36', 'h-48', 'h-44', 'h-52', 'h-36', 'h-44'];
const SKELETON_COLORS = [
  'bg-[#FFF5B8]/70',
  'bg-[#FFDCE8]/70',
  'bg-[#DCEEFF]/70',
  'bg-[#DCF5E2]/70',
  'bg-[#EAE2FF]/70',
];

export function NotesWall({
  section,
  notes,
  loading,
  loadingMore,
  hasMore,
  error,
  newNoteIds,
  onLoadMore,
  onRetry,
  onLeaveNote,
  onReportNote,
  onReadMoreNote,
  onShareNote,
}: NotesWallProps) {
  if (!isSupabaseConfigured) {
    return (
      <section
        aria-label="Setup required"
        className="mx-auto max-w-2xl px-4 py-10 sm:px-6"
      >
        <div className="rounded-md border border-[#2C2825]/15 bg-[#FFFDF8] p-6 shadow-xs sm:p-8">
          <div className="flex items-start gap-3">
            <Wrench className="mt-0.5 h-5 w-5 shrink-0 text-[#6E655E]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-[#2C2825]">
                Connect Supabase to activate THE WALL
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6E655E]">
                Add your <code className="rounded bg-[#2C2825]/6 px-1.5 py-0.5 text-xs">VITE_SUPABASE_URL</code> and{' '}
                <code className="rounded bg-[#2C2825]/6 px-1.5 py-0.5 text-xs">VITE_SUPABASE_ANON_KEY</code> in{' '}
                <code className="rounded bg-[#2C2825]/6 px-1.5 py-0.5 text-xs">.env.local</code>, run the SQL migration in{' '}
                <code className="rounded bg-[#2C2825]/6 px-1.5 py-0.5 text-xs">supabase/migrations/</code>, and deploy the Edge Functions.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section
        aria-label="Loading notes"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="columns-1 gap-5 min-[480px]:columns-2 md:columns-3 lg:columns-4">
          {SKELETON_HEIGHTS.map((height, idx) => (
            <div
              key={idx}
              className={`mb-5 break-inside-avoid animate-pulse rounded-[4px] border border-black/5 p-5 ${height} ${
                SKELETON_COLORS[idx % SKELETON_COLORS.length]
              }`}
            />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        aria-label="Error loading notes"
        className="mx-auto max-w-lg px-4 py-12 text-center sm:px-6"
      >
        <div className="rounded-md border border-red-900/15 bg-[#FFFDF8] p-6 shadow-xs">
          <AlertCircle className="mx-auto h-8 w-8 text-red-700/80" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-[#2C2825]">
            Couldn&apos;t load the wall
          </h2>
          <p className="mt-1 text-sm text-[#6E655E]">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[#2C2825]/20 bg-white px-4 py-2 text-sm font-medium text-[#2C2825] hover:bg-[#FAF6EE]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Try again</span>
          </button>
        </div>
      </section>
    );
  }

  if (notes.length === 0) {
    return (
      <section
        aria-label="Empty wall"
        className="mx-auto max-w-md px-4 py-14 text-center sm:px-6"
      >
        <div className="sticky-paper mx-auto -rotate-1 rounded-[4px] border border-[#EFE08B] bg-[#FFF5B8] px-7 py-9 text-[#2D2922]">
          {section === 'faculty' ? (
            <>
              <GraduationCap className="mx-auto h-8 w-8 text-[#6A604B]" aria-hidden="true" />
              <h2 className="mt-3 font-hand text-2xl font-bold">
                Notes from the faculty are coming soon.
              </h2>
              <p className="mt-2 text-sm text-[#6A604B]">
                Check back soon to read handwritten messages from our professors.
              </p>
            </>
          ) : (
            <>
              <StickyNote className="mx-auto h-8 w-8 text-[#6A604B]" aria-hidden="true" />
              <h2 className="mt-3 font-hand text-2xl font-bold">
                The wall is waiting for its first note.
              </h2>
              <p className="mt-2 text-sm text-[#6A604B]">
                Be the first from the batch to pin a memory, confession, or inside joke.
              </p>
              <button
                type="button"
                onClick={onLeaveNote}
                className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center rounded-md bg-[#2C2825] px-5 py-2 text-sm font-semibold text-[#FAF6EE] hover:bg-[#3B3632]"
              >
                + Leave the first note
              </button>
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Notes wall"
      className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8"
    >
      <div className="columns-1 gap-5 min-[480px]:columns-2 md:columns-3 lg:columns-4">
        {notes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            isNew={newNoteIds.has(note.id)}
            onReport={onReportNote}
            onReadMore={onReadMoreNote}
            onShare={onShareNote}
          />
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-[#2C2825]/20 bg-[#FFFDF8] px-6 py-2.5 text-sm font-medium text-[#2C2825] shadow-xs transition-colors hover:bg-[#FFF5B8]/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingMore ? 'Loading more notes…' : 'Load more notes'}
          </button>
        </div>
      )}
    </section>
  );
}
