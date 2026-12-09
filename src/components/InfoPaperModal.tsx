import { useEffect } from 'react';
import { BookOpen, FileText, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export type InfoPaperType = 'letter' | 'guidelines';

interface InfoPaperModalProps {
  paper: InfoPaperType | null;
  onClose: () => void;
}

export function InfoPaperModal({ paper, onClose }: InfoPaperModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!paper) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paper, onClose]);

  const isLetter = paper === 'letter';

  return (
    <AnimatePresence>
      {paper && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="info-paper-title"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2C2825]/45"
          />

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="sticky-paper torn-notepad relative z-10 max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-b-[4px] border-x border-b border-[#E2D9C5] px-6 pt-8 pb-6 text-[#2C2825] shadow-xl sm:px-8 sm:pt-10 sm:pb-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-black/10 pb-3.5">
              <div className="flex items-center gap-2">
                {isLetter ? (
                  <FileText className="h-4 w-4 text-[#6E655E]" aria-hidden="true" />
                ) : (
                  <BookOpen className="h-4 w-4 text-[#506478]" aria-hidden="true" />
                )}
                <h2
                  id="info-paper-title"
                  className="font-display text-xl font-bold tracking-tight"
                >
                  {isLetter ? 'A note from Hashim' : 'Wall Guidelines'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-black/60 hover:bg-black/6 hover:text-black"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isLetter ? (
              <div className="mt-5 space-y-4 font-hand text-[19px] leading-relaxed text-[#35302C]">
                <p>Hey batchmates,</p>
                <p>
                  I built this little corner so we’d have a place to leave behind all the
                  random thoughts, late-night memories, inside jokes, and things we never got
                  around to saying out loud.
                </p>
                <p>
                  No sign-ups, no algorithms—just pick a sticky note, choose whether to put
                  your name on it or stay completely anonymous, and pin it to the wall.
                </p>
                <p>
                  Years from now, I hope coming back and reading this feels like walking past
                  our old noticeboard one more time.
                </p>
                <p className="pt-2 font-sans text-sm font-semibold text-[#2C2825]">
                  — Hashim Malik
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#2C3744]">
                <p className="text-[#506478]">
                  A few simple house rules to keep this wall welcoming for everyone:
                </p>
                <ul className="space-y-2.5">
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[#212A33]">1.</span>
                    <span>
                      <strong>Be kind &amp; respectful.</strong> Jokes and teasing are fine,
                      but no harassment, hate speech, or targeted bullying.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[#212A33]">2.</span>
                    <span>
                      <strong>Protect privacy.</strong> Never post someone’s phone number,
                      address, or private personal info.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[#212A33]">3.</span>
                    <span>
                      <strong>No spam or promos.</strong> Keep the wall for genuine batch
                      memories, confessions, and shoutouts.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="font-bold text-[#212A33]">4.</span>
                    <span>
                      <strong>See something off?</strong> Tap the small flag icon on any note
                      to send it to moderation.
                    </span>
                  </li>
                </ul>
              </div>
            )}

            <div className="mt-6 flex justify-end border-t border-black/10 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] cursor-pointer rounded-md bg-[#2C2825] px-4 py-2 text-xs font-semibold text-[#FAF6EE] hover:bg-[#3B3632]"
              >
                Back to the wall
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
