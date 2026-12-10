import { useEffect, useState } from 'react';
import { Check, Copy, Download, Loader2, Share2, X } from 'lucide-react';
import { getNoteShareUrl, shareNoteLink, downloadNoteAsImage } from '../lib/shareNote';
import type { Note } from '../types/note';

interface ShareNoteModalProps {
  note: Note | null;
  onClose: () => void;
  onToast: (message: string) => void;
}

export function ShareNoteModal({ note, onClose, onToast }: ShareNoteModalProps) {
  const [copied, setCopied] = useState(false);
  const [savingImage, setSavingImage] = useState(false);

  useEffect(() => {
    if (!note) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [note, onClose]);

  if (!note) return null;

  const shareUrl = getNoteShareUrl(note.id);
  const hasNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopyOrShareLink = async () => {
    try {
      const result = await shareNoteLink(note);
      if (result === 'copied') {
        setCopied(true);
        onToast('Note link copied to clipboard!');
        window.setTimeout(() => setCopied(false), 2000);
      } else if (result === 'shared') {
        onClose();
      }
    } catch {
      onToast('Could not share link. Please try again.');
    }
  };

  const handleCopyDirect = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onToast('Note link copied to clipboard!');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast('Could not copy link.');
    }
  };

  const handleSaveImage = async () => {
    if (savingImage) return;
    setSavingImage(true);
    try {
      await downloadNoteAsImage(note);
      onToast('Note saved as image!');
      onClose();
    } catch {
      onToast('Could not save image. Please try again.');
    } finally {
      setSavingImage(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div className="fixed inset-0 bg-[#2C2825]/45" onClick={onClose} />

      <div className="relative z-10 w-full max-w-sm rounded-lg border border-[#2C2825]/15 bg-[#FAF6EE] p-5 shadow-xl sm:p-6">
        <div className="flex items-center justify-between border-b border-[#2C2825]/10 pb-3">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-[#6E655E]" aria-hidden="true" />
            <h2 id="share-modal-title" className="text-base font-bold text-[#2C2825]">
              Share note
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#6E655E] hover:bg-[#2C2825]/8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {hasNativeShare ? (
            <>
              <button
                type="button"
                onClick={() => void handleCopyOrShareLink()}
                className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-md border border-[#2C2825]/15 bg-white px-4 py-2.5 text-left text-sm font-medium text-[#2C2825] transition-colors hover:bg-[#FFF9EC]"
              >
                <Share2 className="h-4 w-4 shrink-0 text-[#6E655E]" aria-hidden="true" />
                <span>Share link…</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyDirect()}
                className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-md border border-[#2C2825]/15 bg-white px-4 py-2.5 text-left text-sm font-medium text-[#2C2825] transition-colors hover:bg-[#FFF9EC]"
              >
                {copied ? (
                  <Check className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4 shrink-0 text-[#6E655E]" aria-hidden="true" />
                )}
                <span>{copied ? 'Link copied!' : 'Copy link'}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => void handleCopyDirect()}
              className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-md border border-[#2C2825]/15 bg-white px-4 py-2.5 text-left text-sm font-medium text-[#2C2825] transition-colors hover:bg-[#FFF9EC]"
            >
              {copied ? (
                <Check className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4 shrink-0 text-[#6E655E]" aria-hidden="true" />
              )}
              <span>{copied ? 'Link copied!' : 'Copy note link'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleSaveImage()}
            disabled={savingImage}
            className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-md border border-[#2C2825] bg-[#2C2825] px-4 py-2.5 text-left text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#3B3632] disabled:opacity-60"
          >
            {savingImage ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{savingImage ? 'Generating image…' : 'Save as image'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
