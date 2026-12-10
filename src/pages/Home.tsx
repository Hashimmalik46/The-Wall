import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BackToTop } from '../components/BackToTop';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { CreateNoteModal } from '../components/CreateNoteModal';
import { FilterBar } from '../components/FilterBar';
import { Footer } from '../components/Footer';
import { Hero } from '../components/Hero';
import { NoteDetailModal } from '../components/NoteDetailModal';
import { NotesWall } from '../components/NotesWall';
import { ReportModal } from '../components/ReportModal';
import { ShareNoteModal } from '../components/ShareNoteModal';
import { Toast } from '../components/Toast';
import { WallBackgroundDecor } from '../components/WallBackgroundDecor';
import { useNotes } from '../hooks/useNotes';
import { useRealtimeNotes } from '../hooks/useRealtimeNotes';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Note, NoteTag, WallFilter, WallSection } from '../types/note';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [section, setSection] = useState<WallSection>('batch');
  const [filter, setFilter] = useState<WallFilter>('latest');
  const [selectedTag, setSelectedTag] = useState<NoteTag | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [readingNote, setReadingNote] = useState<Note | null>(null);
  const [sharingNote, setSharingNote] = useState<Note | null>(null);
  const [reportingNote, setReportingNote] = useState<Note | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const {
    notes,
    totalCount,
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
  } = useNotes(section, filter, selectedTag);

  useRealtimeNotes({
    onNoteApproved: prependNote,
    onNoteRemoved: removeNote,
  });

  // Open ?note=<id> deep links automatically
  const sharedNoteId = searchParams.get('note');
  useEffect(() => {
    if (!sharedNoteId || !UUID_REGEX.test(sharedNoteId)) return;
    if (!isSupabaseConfigured || !supabase) return;

    const existing = notes.find((n) => n.id === sharedNoteId);
    if (existing) {
      setReadingNote(existing);
      return;
    }

    let cancelled = false;
    void supabase
      .from('notes')
      .select('id, content, author_name, is_anonymous, color, tag, is_pinned, is_faculty, image_url, created_at, status')
      .eq('id', sharedNoteId)
      .eq('status', 'approved')
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled && data) {
          setReadingNote(data as Note);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [sharedNoteId, notes]);

  const handleCloseReadingNote = useCallback(() => {
    setReadingNote(null);
    if (searchParams.has('note')) {
      const next = new URLSearchParams(searchParams);
      next.delete('note');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleNoteCreated = useCallback(
    (note: Note) => {
      setConfettiKey((k) => k + 1);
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
          section={section}
          onChangeSection={setSection}
          activeFilter={filter}
          onChangeFilter={setFilter}
          selectedTag={selectedTag}
          onChangeTag={setSelectedTag}
          onReshuffle={reshuffle}
          noteCount={totalCount}
          loading={loading}
        />

        <NotesWall
          section={section}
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
          onShareNote={setSharingNote}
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
        onClose={handleCloseReadingNote}
        onShare={(note) => {
          handleCloseReadingNote();
          setSharingNote(note);
        }}
        onReport={(note) => {
          handleCloseReadingNote();
          setReportingNote(note);
        }}
      />

      <ShareNoteModal
        key={sharingNote?.id ?? 'share-closed'}
        note={sharingNote}
        onClose={() => setSharingNote(null)}
        onToast={setToastMessage}
      />

      <ReportModal
        key={reportingNote?.id ?? 'report-closed'}
        note={reportingNote}
        onClose={() => setReportingNote(null)}
        onSubmitted={handleReportSubmitted}
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
      <BackToTop />
      <ConfettiBurst burstKey={confettiKey} />
    </div>
  );
}
