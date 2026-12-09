import { useEffect } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Note } from '../types/note';

interface UseRealtimeNotesOptions {
  onNoteApproved: (note: Note) => void;
  onNoteRemoved: (noteId: string) => void;
}

export function useRealtimeNotes({
  onNoteApproved,
  onNoteRemoved,
}: UseRealtimeNotesOptions) {
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const channel = supabase
      .channel('public:notes-wall')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notes',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const note = payload.new as Note;
            if (note && note.status === 'approved') {
              onNoteApproved(note);
            }
          } else if (payload.eventType === 'UPDATE') {
            const note = payload.new as Note;
            if (!note) return;
            if (note.status === 'approved') {
              onNoteApproved(note);
            } else {
              onNoteRemoved(note.id);
            }
          } else if (payload.eventType === 'DELETE') {
            const oldRecord = payload.old as { id?: string } | null;
            if (oldRecord?.id) {
              onNoteRemoved(oldRecord.id);
            }
          }
        },
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, [onNoteApproved, onNoteRemoved]);
}
