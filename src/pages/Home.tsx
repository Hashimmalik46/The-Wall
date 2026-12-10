import { useCallback, useEffect, useState } from 'react';
import { CreateNoteModal } from '../components/CreateNoteModal';
import { FilterBar } from '../components/FilterBar';
import { Footer } from '../components/Footer';
import { Hero } from '../components/Hero';
import { NoteDetailModal } from '../components/NoteDetailModal';
import { NotesWall } from '../components/NotesWall';
import { ReportModal } from '../components/ReportModal';
import { Toast } from '../components/Toast';
import { WallBackgroundDecor } from '../components/WallBackgroundDecor';
import { useNotes } from '../hooks/useNotes';
import { useRealtimeNotes } from '../hooks/useRealtimeNotes';
import type { Note, NoteTag, WallFilter } from '../types/note';

export function Home() {
  const [filter, setFilter] = useState<WallFilter>('latest');
  const [selectedTag, setSelectedTag] = useState<NoteTag | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [readingNote, setReadingNote] = useState<Note | null>(null);
  const [reportingNote, setReportingNote] = useState<Note | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const {
    notes,
    loading,
    loadingMore,
    hasMore,
    error,
    newNoteIds,
    loadMore,
    refresh,
    prependNote,
    removeNote,
    reshuffle,
  } = useNotes(filter, selectedTag);

  useRealtimeNotes({
    onNoteApproved: prependNote,
    onNoteRemoved: removeNote,
  });

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleNoteCreated = useCallback(
    (note: Note) => {
      if (note.status === 'approved') {
        prependNote(note);
        setToastMessage('Your note is pinned to the wall!');
      } else {
        setToastMessage(
          'Note submitted! It will appear on the wall once approved by a moderator.',
        );
      }
    },
    [prependNote],
  );

  const handleReportSubmitted = useCallback(() => {
    setToastMessage('Thanks — your report has been sent to the moderators.');
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col">
      <WallBackgroundDecor />
      <main className="relative z-10 flex-1">
        <Hero onLeaveNote={() => setIsCreateOpen(true)} />

        <FilterBar
          activeFilter={filter}
          onChangeFilter={setFilter}
          selectedTag={selectedTag}
          onChangeTag={setSelectedTag}
          onReshuffle={reshuffle}
          noteCount={notes.length}
        />

        <NotesWall
          notes={notes}
          loading={loading}
          loadingMore={loadingMore}
          hasMore={hasMore}
          error={error}
          newNoteIds={newNoteIds}
          onLoadMore={loadMore}
          onRetry={refresh}
          onLeaveNote={() => setIsCreateOpen(true)}
          onReportNote={setReportingNote}
          onReadMoreNote={setReadingNote}
        />
      </main>

      <div className="relative z-10">
        <Footer />
      </div>

      <CreateNoteModal
        key={isCreateOpen ? 'create-open' : 'create-closed'}
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={handleNoteCreated}
      />

      <NoteDetailModal
        note={readingNote}
        onClose={() => setReadingNote(null)}
        onReport={(note) => {
          setReadingNote(null);
          setReportingNote(note);
        }}
      />

      <ReportModal
        key={reportingNote?.id ?? 'report-closed'}
        note={reportingNote}
        onClose={() => setReportingNote(null)}
        onSubmitted={handleReportSubmitted}
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
