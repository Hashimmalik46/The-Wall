import type { NoteColor, NoteTag, ReportReason } from '../types/note';

export const MAX_NOTE_LENGTH = 1500;
export const MAX_AUTHOR_NAME_LENGTH = 40;
export const MAX_REPORT_DETAILS_LENGTH = 300;

export const ALLOWED_COLORS: readonly NoteColor[] = [
  'yellow',
  'pink',
  'blue',
  'green',
  'lavender',
] as const;

export const NOTE_TAGS: readonly { value: NoteTag; label: string }[] = [
  { value: 'memory', label: 'Memory' },
  { value: 'confession', label: 'Confession' },
  { value: 'shoutout', label: 'Shoutout' },
  { value: 'inside_joke', label: 'Inside Joke' },
] as const;

export function getNoteTagLabel(tag: NoteTag | null | undefined): string | null {
  if (!tag) return null;
  return NOTE_TAGS.find((t) => t.value === tag)?.label ?? null;
}

export const REPORT_REASONS: readonly { value: ReportReason; label: string }[] = [
  { value: 'spam', label: 'Spam or advertising' },
  { value: 'harassment', label: 'Harassment or hate speech' },
  { value: 'personal_info', label: 'Shares private personal info' },
  { value: 'inappropriate', label: 'Inappropriate or offensive content' },
  { value: 'other', label: 'Other' },
] as const;

export interface NoteValidationResult {
  valid: boolean;
  error: string | null;
}

export function validateNoteContent(content: string): NoteValidationResult {
  const normalized = content.replace(/\r\n/g, '\n');
  if (normalized.trim().length === 0) {
    return { valid: false, error: 'Write something before pinning it to the wall.' };
  }
  if (normalized.length > MAX_NOTE_LENGTH) {
    return {
      valid: false,
      error: `Notes can be at most ${MAX_NOTE_LENGTH} characters.`,
    };
  }
  return { valid: true, error: null };
}

export function validateAuthorName(
  isAnonymous: boolean,
  authorName: string,
): NoteValidationResult {
  if (isAnonymous) {
    return { valid: true, error: null };
  }
  const trimmed = authorName.trim();
  if (trimmed.length > MAX_AUTHOR_NAME_LENGTH) {
    return {
      valid: false,
      error: `Display name must be ${MAX_AUTHOR_NAME_LENGTH} characters or fewer.`,
    };
  }
  return { valid: true, error: null };
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  const now = Date.now();
  const diffSeconds = Math.max(0, Math.floor((now - date.getTime()) / 1000));

  if (diffSeconds < 60) return 'just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
}
