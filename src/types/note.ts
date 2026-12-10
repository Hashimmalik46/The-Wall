export type NoteColor = 'yellow' | 'pink' | 'blue' | 'green' | 'lavender';

export type NoteTag = 'memory' | 'confession' | 'shoutout' | 'inside_joke';

export type NoteStatus = 'pending' | 'approved' | 'hidden';

export type WallFilter = 'latest' | 'oldest' | 'random';

export type WallSection = 'batch' | 'faculty';

export type ReportReason =
  | 'spam'
  | 'harassment'
  | 'personal_info'
  | 'inappropriate'
  | 'other';

export interface Note {
  id: string;
  content: string;
  author_name: string | null;
  is_anonymous: boolean;
  color: NoteColor;
  tag?: NoteTag | null;
  is_pinned?: boolean;
  is_faculty?: boolean;
  image_url?: string | null;
  created_at: string;
  status: NoteStatus;
}

export interface NoteReport {
  id: string;
  note_id: string;
  reason: ReportReason;
  details: string | null;
  created_at: string;
  resolved: boolean;
  notes?: Note | null;
}

export interface HumanCheckChallenge {
  a: number;
  b: number;
  answer: number;
}

export interface SubmitNotePayload {
  content: string;
  author_name: string | null;
  is_anonymous: boolean;
  color: NoteColor;
  tag?: NoteTag | null;
  website?: string; // honeypot
  turnstileToken?: string;
  humanCheck?: HumanCheckChallenge;
}
