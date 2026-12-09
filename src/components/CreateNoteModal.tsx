import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Pin, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { NOTE_COLORS } from '../lib/colors';
import { getFunctionUrl, isSupabaseConfigured } from '../lib/supabase';
import {
  getNoteTagLabel,
  MAX_NOTE_LENGTH,
  NOTE_TAGS,
  validateAuthorName,
  validateNoteContent,
} from '../lib/validation';
import type { Note, NoteColor, NoteTag, SubmitNotePayload } from '../types/note';
import { ColorPicker } from './ColorPicker';
import { IdentitySelector } from './IdentitySelector';
import { TurnstileWidget } from './TurnstileWidget';

const TURNSTILE_SITE_KEY = (
  import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined
)?.trim();

interface CreateNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (note: Note) => void;
}

function createMathChallenge() {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 8) + 2;
  return { a, b };
}

export function CreateNoteModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateNoteModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [content, setContent] = useState('');
  const [color, setColor] = useState<NoteColor>('yellow');
  const [tag, setTag] = useState<NoteTag | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [authorName, setAuthorName] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [challenge] = useState(() => createMathChallenge());
  const [challengeInput, setChallengeInput] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const palette = useMemo(() => NOTE_COLORS[color], [color]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const contentCheck = validateNoteContent(content);
    if (!contentCheck.valid) {
      setError(contentCheck.error);
      return;
    }

    const nameCheck = validateAuthorName(isAnonymous, authorName);
    if (!nameCheck.valid) {
      setError(nameCheck.error);
      return;
    }

    let parsedAnswer: number | undefined;
    if (TURNSTILE_SITE_KEY) {
      if (!turnstileToken) {
        setError('Please complete the verification check before pinning.');
        return;
      }
    } else {
      parsedAnswer = Number(challengeInput.trim());
      if (!Number.isInteger(parsedAnswer) || parsedAnswer !== challenge.a + challenge.b) {
        setError('Please solve the quick human check before pinning.');
        return;
      }
    }

    if (!isSupabaseConfigured) {
      setError('Supabase is not configured yet. Add your project keys in .env.local.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const payload: SubmitNotePayload = {
        content: content.replace(/\r\n/g, '\n'),
        is_anonymous: isAnonymous,
        author_name: isAnonymous ? null : authorName.trim() || null,
        color,
        tag,
        website: websiteHoneypot,
        ...(TURNSTILE_SITE_KEY
          ? { turnstileToken: turnstileToken ?? undefined }
          : {
              humanCheck: {
                a: challenge.a,
                b: challenge.b,
                answer: parsedAnswer!,
              },
            }),
      };

      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
      const response = await fetch(getFunctionUrl('submit-note'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as {
        note?: Note;
        error?: string;
      };

      if (!response.ok || !data.note) {
        throw new Error(data.error ?? 'Could not pin your note. Please try again.');
      }

      // Reset form cleanly
      setContent('');
      setAuthorName('');
      setIsAnonymous(true);
      setColor('yellow');
      setTag(null);
      setChallengeInput('');
      onSuccess(data.note);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Network error while pinning your note. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const remainingChars = MAX_NOTE_LENGTH - content.length;
  const previewAuthor =
    isAnonymous || !authorName.trim() ? 'Anonymous' : authorName.trim();

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-note-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            onClick={() => {
              if (!isSubmitting) onClose();
            }}
            className="fixed inset-0 bg-[#2C2825]/45"
          />

          {/* Modal panel */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#2C2825]/15 bg-[#FAF6EE] p-5 shadow-xl sm:p-7"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#2C2825]/10 pb-3.5">
              <div>
                <h2
                  id="create-note-title"
                  className="font-display text-xl font-bold text-[#2C2825] sm:text-2xl"
                >
                  Leave a note
                </h2>
                <p className="text-xs text-[#6E655E]">
                  Say anything. Your note will be pinned to the batch wall.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#6E655E] transition-colors hover:bg-[#2C2825]/8 hover:text-[#2C2825] disabled:opacity-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
              {/* Honeypot field for bots */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website-field">Website</label>
                <input
                  id="website-field"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteHoneypot}
                  onChange={(e) => setWebsiteHoneypot(e.target.value)}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-12">
                {/* Compose column */}
                <div className="space-y-4 md:col-span-7">
                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="note-content-input"
                        className="text-xs font-semibold tracking-wide text-[#4A433D]"
                      >
                        Your note
                      </label>
                      <span
                        className={`text-xs font-medium ${
                          remainingChars < 30 ? 'text-amber-700' : 'text-[#6E655E]'
                        }`}
                      >
                        {content.length}/{MAX_NOTE_LENGTH}
                      </span>
                    </div>
                    <textarea
                      ref={textareaRef}
                      id="note-content-input"
                      rows={5}
                      maxLength={MAX_NOTE_LENGTH}
                      value={content}
                      onChange={(e) => {
                        setContent(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="What’s on your mind? Write anything…"
                      className="mt-1.5 w-full resize-y rounded-md border border-[#2C2825]/20 bg-white px-3.5 py-3 font-hand text-[19px] leading-relaxed text-[#2C2825] placeholder:text-[#6E655E]/60 focus:border-[#2C2825] focus:outline-none"
                    />
                  </div>

                  <ColorPicker value={color} onChange={setColor} />

                  {/* Optional vibe / tag */}
                  <div>
                    <span className="block text-xs font-semibold tracking-wide text-[#4A433D]">
                      Vibe <span className="font-normal text-[#6E655E]">(optional)</span>
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Note vibe">
                      {NOTE_TAGS.map((t) => {
                        const selected = tag === t.value;
                        return (
                          <button
                            key={t.value}
                            type="button"
                            onClick={() => setTag(selected ? null : t.value)}
                            className={`min-h-[32px] cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                              selected
                                ? 'border-[#2C2825] bg-[#2C2825] text-[#FAF6EE]'
                                : 'border-[#2C2825]/18 bg-white text-[#4A433D] hover:bg-[#FAF6EE]'
                            }`}
                          >
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <IdentitySelector
                    isAnonymous={isAnonymous}
                    authorName={authorName}
                    onToggleAnonymous={setIsAnonymous}
                    onChangeAuthorName={setAuthorName}
                  />
                </div>

                {/* Live note preview column */}
                <div className="md:col-span-5">
                  <span className="block text-xs font-semibold tracking-wide text-[#4A433D]">
                    Live preview
                  </span>
                  <div
                    className={`sticky-paper relative mt-2 flex min-h-[200px] flex-col justify-between rounded-[4px] border px-5 pt-6 pb-4 transition-colors duration-200 ${palette.bg} ${palette.border} ${palette.ink}`}
                  >
                    <span
                      aria-hidden="true"
                      className="note-tape pointer-events-none absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 -rotate-1 rounded-[1px]"
                    />
                    <div>
                      {tag && (
                        <span className="mb-2 inline-block rounded-sm bg-black/6 px-2 py-0.5 text-[11px] font-medium text-[#4A433D]">
                          #{getNoteTagLabel(tag)?.toLowerCase()}
                        </span>
                      )}
                      <p className="line-clamp-6 font-hand whitespace-pre-wrap break-words text-[18px] leading-[1.45]">
                        {content.trim()
                          ? content
                          : 'What’s on your mind? Write anything…'}
                      </p>
                      {(content.length > 220 || content.split('\n').length > 6) && (
                        <span className={`mt-1.5 inline-block text-xs font-semibold underline underline-offset-2 opacity-75 ${palette.muted}`}>
                          Read more
                        </span>
                      )}
                    </div>
                    <div className="mt-5 border-t border-black/8 pt-3">
                      <p className="truncate text-xs font-semibold">— {previewAuthor}</p>
                      <p className={`mt-0.5 text-[11px] ${palette.muted}`}>just now</p>
                    </div>
                  </div>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-red-800/20 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                >
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-3.5 border-t border-[#2C2825]/10 pt-4 md:flex-row md:items-center md:justify-between">
                {/* Anti-bot verification: Cloudflare Turnstile if configured, otherwise built-in check */}
                <div>
                  {TURNSTILE_SITE_KEY ? (
                    <TurnstileWidget
                      siteKey={TURNSTILE_SITE_KEY}
                      onToken={(token) => {
                        setTurnstileToken(token);
                        if (token && error) setError(null);
                      }}
                    />
                  ) : (
                    <div className="rounded-md border border-[#2C2825]/12 bg-white/70 px-3.5 py-2">
                      <label
                        htmlFor="human-check-input"
                        className="flex items-center gap-1.5 text-xs font-medium text-[#4A433D]"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-[#6E655E]" aria-hidden="true" />
                        <span>
                          Quick human check: what is {challenge.a} + {challenge.b}?
                        </span>
                      </label>
                      <input
                        id="human-check-input"
                        type="number"
                        inputMode="numeric"
                        value={challengeInput}
                        onChange={(e) => {
                          setChallengeInput(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="Answer"
                        className="mt-1.5 w-28 rounded-sm border border-[#2C2825]/20 bg-white px-2.5 py-1 text-sm text-[#2C2825] focus:border-[#2C2825] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end md:shrink-0">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isSubmitting}
                    className="min-h-[44px] cursor-pointer rounded-md border border-[#2C2825]/20 bg-white px-4 py-2 text-sm font-medium text-[#4A433D] hover:bg-[#FAF6EE] disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md bg-[#2C2825] px-5 py-2 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#3B3632] disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Pinning…</span>
                      </>
                    ) : (
                      <>
                        <Pin className="h-4 w-4" aria-hidden="true" />
                        <span>Pin it to the wall</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
