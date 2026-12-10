import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Note, NoteTag, WallFilter, WallSection } from '../types/note';

const PAGE_SIZE = 24;

function shuffleNotes(items: Note[]): Note[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sortPinnedFirst(items: Note[]): Note[] {
  const pinned = items.filter((n) => n.is_pinned);
  const unpinned = items.filter((n) => !n.is_pinned);
  return [...pinned, ...unpinned];
}

export function useNotes(
  section: WallSection,
  filter: WallFilter,
  selectedTag: NoteTag | null,
) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [newNoteIds, setNewNoteIds] = useState<Set<string>>(new Set());

  const fetchInitial = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setNotes([]);
      setHasMore(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setTotalCount(0);
    setError(null);

    try {
      const limit = filter === 'random' ? 60 : PAGE_SIZE;
      const isFacultySection = section === 'faculty';
      let query = supabase
        .from('notes')
        .select(
          'id, content, author_name, is_anonymous, color, tag, is_pinned, is_faculty, image_url, created_at, status',
          { count: 'exact' },
        )
        .eq('status', 'approved')
        .eq('is_faculty', isFacultySection);

      if (!isFacultySection && selectedTag) {
        query = query.eq('tag', selectedTag);
      }

      if (filter === 'oldest') {
        const { data, count, error: queryError } = await query
          .order('created_at', { ascending: true })
          .range(0, limit - 1);

        if (queryError) {
          throw queryError;
        }

        const rows = (data ?? []) as Note[];
        setNotes(rows);
        setTotalCount(count ?? rows.length);
        setHasMore(rows.length === PAGE_SIZE);
      } else {
        const { data, count, error: queryError } = await query
          .order('is_pinned', { ascending: false })
          .order('created_at', { ascending: false })
          .range(0, limit - 1);

        if (queryError) {
          throw queryError;
        }

        const rows = (data ?? []) as Note[];
        setTotalCount(count ?? rows.length);
        if (filter === 'random') {
          setNotes(shuffleNotes(rows));
          setHasMore(false);
        } else {
          setNotes(rows);
          setHasMore(rows.length === PAGE_SIZE);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load notes from the wall. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, [section, filter, selectedTag]);

  useEffect(() => {
    void fetchInitial();
  }, [fetchInitial]);

  const loadMore = useCallback(async () => {
    if (!supabase || loadingMore || !hasMore || filter === 'random') return;

    setLoadingMore(true);
    try {
      const from = notes.length;
      const to = from + PAGE_SIZE - 1;
      const isFacultySection = section === 'faculty';
      let query = supabase
        .from('notes')
        .select(
          'id, content, author_name, is_anonymous, color, tag, is_pinned, is_faculty, image_url, created_at, status',
          { count: 'exact' },
        )
        .eq('status', 'approved')
        .eq('is_faculty', isFacultySection);

      if (!isFacultySection && selectedTag) {
        query = query.eq('tag', selectedTag);
      }

      const orderedQuery =
        filter === 'oldest'
          ? query.order('created_at', { ascending: true })
          : query
              .order('is_pinned', { ascending: false })
              .order('created_at', { ascending: false });

      const { data, error: queryError } = await orderedQuery.range(from, to);

      if (queryError) {
        throw queryError;
      }

      const rows = (data ?? []) as Note[];
      setNotes((prev) => {
        const existingIds = new Set(prev.map((n) => n.id));
        const uniqueNew = rows.filter((r) => !existingIds.has(r.id));
        return [...prev, ...uniqueNew];
      });
      setHasMore(rows.length === PAGE_SIZE);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load more notes.',
      );
    } finally {
      setLoadingMore(false);
    }
  }, [section, filter, hasMore, loadingMore, notes.length, selectedTag]);

  const prependNote = useCallback(
    (note: Note) => {
      if (note.status !== 'approved') return;
      if (Boolean(note.is_faculty) !== (section === 'faculty')) return;
      if (section === 'batch' && selectedTag && note.tag !== selectedTag) return;

      let isNewNote = false;
      setNotes((prev) => {
        const existingIdx = prev.findIndex((item) => item.id === note.id);
        if (existingIdx !== -1) {
          // Update existing note (e.g. if pinned/unpinned in realtime)
          const updated = prev.map((item) => (item.id === note.id ? note : item));
          return filter === 'latest' ? sortPinnedFirst(updated) : updated;
        }
        isNewNote = true;
        if (filter === 'oldest') {
          return prev;
        }
        const next = [note, ...prev];
        return filter === 'latest' ? sortPinnedFirst(next) : next;
      });
      if (isNewNote) {
        setTotalCount((c) => c + 1);
      }
      setNewNoteIds((prev) => {
        const next = new Set(prev);
        next.add(note.id);
        return next;
      });
    },
    [section, filter, selectedTag],
  );

  const removeNote = useCallback((id: string) => {
    setNotes((prev) => {
      const exists = prev.some((item) => item.id === id);
      if (exists) {
        setTotalCount((c) => Math.max(0, c - 1));
      }
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const reshuffle = useCallback(() => {
    setNotes((prev) => shuffleNotes(prev));
  }, []);

  return {
    notes,
    totalCount,
    loading,
    loadingMore,
    hasMore,
    error,
    newNoteIds,
    loadMore,
    refresh: fetchInitial,
    prependNote,
    removeNote,
    reshuffle,
  };
}
