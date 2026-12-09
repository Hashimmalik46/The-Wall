import { useState } from 'react';
import { BookOpen, FileText, Plus } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { InfoPaperModal, type InfoPaperType } from './InfoPaperModal';

interface HeroProps {
  onLeaveNote: () => void;
}

export function Hero({ onLeaveNote }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [openPaper, setOpenPaper] = useState<InfoPaperType | null>(null);

  return (
    <>
      <header className="relative mx-auto max-w-6xl px-4 pt-12 pb-8 text-center sm:px-6 sm:pt-16 sm:pb-10">
        {/* Desktop Top-Left Pinned Letter */}
        <button
          type="button"
          onClick={() => setOpenPaper('letter')}
          className="sticky-paper torn-notepad-sm corner-float-left hidden w-48 cursor-pointer rounded-b-[4px] border-x border-b border-[#E2D9C5] px-4 pt-7 pb-3.5 text-left text-[#2C2825] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C2825] lg:absolute lg:top-10 lg:left-8 lg:block"
        >
          {/* Pushpin on top-left */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_2px_3px_rgba(44,40,37,0.35)] ring-1 ring-rose-700/30"
          >
            <span className="absolute top-0.5 left-0.5 h-1 w-1 rounded-full bg-white/75" />
          </span>

          <div className="flex items-center gap-1.5 pl-4 text-[11px] font-semibold text-[#6E655E]">
            <FileText className="h-3 w-3" aria-hidden="true" />
            <span>A note from Hashim</span>
          </div>
          <p className="mt-1.5 font-hand text-[16px] leading-snug text-[#3F3934]">
            “Hey batchmates, I built this little corner so we’d have a place...”
          </p>
          <span className="mt-2 block text-[11px] font-semibold text-[#2C2825] underline underline-offset-2">
            Read letter →
          </span>
        </button>

        {/* Desktop Top-Right Pinned Guidelines */}
        <button
          type="button"
          onClick={() => setOpenPaper('guidelines')}
          className="sticky-paper torn-notepad-sm corner-float-right hidden w-48 cursor-pointer rounded-b-[4px] border-x border-b border-[#E2D9C5] px-4 pt-7 pb-3.5 text-left text-[#2C2825] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C2825] lg:absolute lg:top-20 lg:right-8 lg:block"
        >
          {/* Pushpin on top-left */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_2px_3px_rgba(44,40,37,0.35)] ring-1 ring-rose-700/30"
          >
            <span className="absolute top-0.5 left-0.5 h-1 w-1 rounded-full bg-white/75" />
          </span>

          <div className="flex items-center gap-1.5 pl-4 text-[11px] font-semibold text-[#6E655E]">
            <BookOpen className="h-3 w-3" aria-hidden="true" />
            <span>Wall Guidelines</span>
          </div>
          <ul className="mt-1.5 space-y-0.5 font-hand text-[15px] leading-snug text-[#3F3934]">
            <li>• Be kind &amp; respectful</li>
            <li>• No private info</li>
            <li>• Flag anything off</li>
          </ul>
          <span className="mt-2 block text-[11px] font-semibold text-[#2C2825] underline underline-offset-2">
            Read rules →
          </span>
        </button>

        {/* Center Hero */}
        <motion.div
          className="mx-auto max-w-2xl"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <h1 className="inline-flex items-start justify-center gap-1.5 font-display text-5xl font-bold tracking-tight text-[#2C2825] sm:text-6xl md:text-7xl">
            <span>THE WALL</span>
            <span className="-mt-1 inline-block rotate-6 rounded-sm border border-[#E5D26E] bg-[#FFF5B8] px-2 py-0.5 font-hand text-xl font-bold tracking-normal text-[#4A433D] shadow-xs sm:text-2xl">
              ’23
            </span>
          </h1>

          <p className="mt-4 font-hand text-2xl text-[#3F3934] sm:text-[28px]">
            “Say anything. Leave something behind.”
          </p>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#6E655E] sm:text-base">
            “A little corner of the internet for your thoughts, confessions, memories and
            everything in between.”
          </p>

          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={onLeaveNote}
              className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-md border border-[#2C2825] bg-[#2C2825] px-6 py-3 text-sm font-semibold text-[#FAF6EE] shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#3B3632] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C2825] sm:text-base"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              <span>Leave a note</span>
            </button>
          </div>

          {/* Mobile / Tablet compact pinned notepad buttons */}
          <div className="mx-auto mt-7 grid max-w-sm grid-cols-2 gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setOpenPaper('letter')}
              className="sticky-paper torn-notepad-sm -rotate-1 cursor-pointer rounded-b-[4px] border-x border-b border-[#E2D9C5] px-3 pt-6 pb-3 text-left text-[#2C2825] transition-transform active:scale-98"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_1px_2px_rgba(44,40,37,0.35)] ring-1 ring-rose-700/30"
              >
                <span className="absolute top-0.5 left-0.5 h-0.5 w-0.5 rounded-full bg-white/75" />
              </span>
              <span className="block pl-3.5 text-[11px] font-semibold text-[#2C2825]">
                A note from Hashim
              </span>
              <span className="mt-1 block font-hand text-[14px] leading-tight text-[#6E655E]">
                Read letter →
              </span>
            </button>

            <button
              type="button"
              onClick={() => setOpenPaper('guidelines')}
              className="sticky-paper torn-notepad-sm rotate-1 cursor-pointer rounded-b-[4px] border-x border-b border-[#E2D9C5] px-3 pt-6 pb-3 text-left text-[#2C2825] transition-transform active:scale-98"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_1px_2px_rgba(44,40,37,0.35)] ring-1 ring-rose-700/30"
              >
                <span className="absolute top-0.5 left-0.5 h-0.5 w-0.5 rounded-full bg-white/75" />
              </span>
              <span className="block pl-3.5 text-[11px] font-semibold text-[#2C2825]">
                Wall Guidelines
              </span>
              <span className="mt-1 block font-hand text-[14px] leading-tight text-[#6E655E]">
                Read rules →
              </span>
            </button>
          </div>
        </motion.div>
      </header>

      <InfoPaperModal paper={openPaper} onClose={() => setOpenPaper(null)} />
    </>
  );
}
