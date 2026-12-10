export const ALLOWED_COLORS = ['yellow', 'pink', 'blue', 'green', 'lavender'] as const;
export type NoteColor = (typeof ALLOWED_COLORS)[number];

export const ALLOWED_TAGS = ['memory', 'confession', 'shoutout', 'inside_joke'] as const;
export type NoteTag = (typeof ALLOWED_TAGS)[number];

export const ALLOWED_REPORT_REASONS = [
  'spam',
  'harassment',
  'personal_info',
  'inappropriate',
  'other',
] as const;
export type ReportReason = (typeof ALLOWED_REPORT_REASONS)[number];

export const MAX_CONTENT_LENGTH = 1500;
export const MAX_AUTHOR_NAME_LENGTH = 40;
export const MAX_REPORT_DETAILS_LENGTH = 300;

export function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

/**
 * Generates a daily-rotating one-way SHA-256 hash for rate limiting.
 * Never stored alongside notes, preserving anonymity.
 */
export async function hashForRateLimit(
  req: Request,
  scope: string,
  salt: string,
): Promise<string> {
  const forwarded = req.headers.get('x-forwarded-for') ?? 'unknown';
  const clientIp = forwarded.split(',')[0].trim();
  const dayBucket = new Date().toISOString().slice(0, 10);
  const input = `${scope}:${dayBucket}:${salt}:${clientIp}`;
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(input),
  );
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${scope}:${dayBucket}:${hex.slice(0, 32)}`;
}
