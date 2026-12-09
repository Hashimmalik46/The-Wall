import { useState } from 'react';
import { BookOpen, FileText, Plus } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { WALL_CONTENT } from '../config/wallContent';
import { InfoPaperModal, type InfoPaperType } from './InfoPaperModal';

interface HeroProps {
  onLeaveNote: () => void;
}

export function Hero({ onLeaveNote }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [openPaper, setOpenPaper] = useState<InfoPaperType | null>(null);
  const { hero, letter, guidelines } = WALL_CONTENT;

  return (
    <>
      <header className="relative mx-auto max-w-6xl px-4 pt-12 pb-8 text-center sm:px-6 sm:pt-16 sm:pb-10">
        {/* Desktop Top-Left Pinned Letter */}
        <button
          type="button"
          onClick={() => setOpenPaper('letter')}
          className="sticky-paper torn-notepad-sm corner-float-left hidden w-48 cursor-pointer rounded-b-[4px] border-x border-b border-[#E2D9C5] px-4 pt-7 pb-3.5 text-left text-[#2C2825] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C2825] lg:absolute lg:top-10 lg:left-8 lg:block"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_2px_3px_rgba(44,40,37,0.35)] ring-1 ring-rose-700/30"
          >
            <span className="absolute top-0.5 left-0.5 h-1 w-1 rounded-full bg-white/75" />
          </span>

          <div className="flex items-center gap-1.5 pl-4 text-[11px] font-semibold text-[#6E655E]">
            <FileText className="h-3 w-3" aria-hidden="true" />
            <span>{letter.cardTitle}</span>
          </div>
          <p className="mt-1.5 font-hand text-[16px] leading-snug text-[#3F3934]">
            {letter.cardTeaser}
          </p>
          <span className="mt-2 block text-[11px] font-semibold text-[#2C2825] underline underline-offset-2">
            {letter.cardCta}
          </span>
        </button>

        {/* Desktop Top-Right Pinned Guidelines */}
        <button
          type="button"
          onClick={() => setOpenPaper('guidelines')}
          className="sticky-paper torn-notepad-sm corner-float-right hidden w-48 cursor-pointer rounded-b-[4px] border-x border-b border-[#E2D9C5] px-4 pt-7 pb-3.5 text-left text-[#2C2825] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C2825] lg:absolute lg:top-20 lg:right-8 lg:block"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_2px_3px_rgba(44,40,37,0.35)] ring-1 ring-rose-700/30"
          >
            <span className="absolute top-0.5 left-0.5 h-1 w-1 rounded-full bg-white/75" />
          </span>

          <div className="flex items-center gap-1.5 pl-4 text-[11px] font-semibold text-[#6E655E]">
            <BookOpen className="h-3 w-3" aria-hidden="true" />
            <span>{guidelines.cardTitle}</span>
          </div>
          <ul className="mt-1.5 space-y-0.5 font-hand text-[15px] leading-snug text-[#3F3934]">
            {guidelines.cardBullets.map((bullet) => (
              <li key={bullet}>• {bullet}</li>
            ))}
          </ul>
          <span className="mt-2 block text-[11px] font-semibold text-[#2C2825] underline underline-offset-2">
            {guidelines.cardCta}
          </span>
        </button>

        {/* Center Hero */}
        <motion.div
          className="relative mx-auto max-w-2xl"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          {/* Subtle hand-drawn sparkles top-left of title */}
          <svg
            aria-hidden="true"
            viewBox="0 0 48 48"
            fill="none"
            className="pointer-events-none absolute -top-3 left-4 h-7 w-7 -rotate-12 text-[#6E655E]/25 sm:left-14 sm:h-8 sm:w-8"
          >
            <path
              d="M20 8L22.5 17.5L32 20L22.5 22.5L20 32L17.5 22.5L8 20L17.5 17.5L20 8Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="37" cy="12" r="2" fill="currentColor" />
          </svg>

          {/* Subtle hand-drawn swirl/doodle top-right of title */}
          <svg
            aria-hidden="true"
            viewBox="0 0 48 48"
            fill="none"
            className="pointer-events-none absolute top-1 right-4 h-7 w-7 rotate-12 text-[#6E655E]/22 sm:right-14 sm:h-8 sm:w-8"
          >
            <path
              d="M12 32C16 20 26 14 34 18C40 21 38 30 30 30C24 30 24 22 30 20"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>

          <h1 className="inline-flex items-start justify-center gap-1.5 font-display text-5xl font-bold tracking-tight text-[#2C2825] sm:text-6xl md:text-7xl">
            <span>{hero.title}</span>
            {hero.batchBadge && (
              <span className="-mt-1 inline-block rotate-6 rounded-sm border border-[#E5D26E] bg-[#FFF5B8] px-2 py-0.5 font-hand text-xl font-bold tracking-normal text-[#4A433D] shadow-xs sm:text-2xl">
                {hero.batchBadge}
              </span>
            )}
          </h1>

          <p className="mt-4 font-hand text-2xl text-[#3F3934] sm:text-[28px]">
            {hero.tagline}
          </p>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#6E655E] sm:text-base">
            {hero.subtitle}
          </p>

          <div className="relative mt-7 flex justify-center">
            {/* Subtle curved arrow pointing to CTA */}
            <svg
              aria-hidden="true"
              viewBox="0 0 56 40"
              fill="none"
              className="pointer-events-none absolute -top-2 left-[calc(50%-124px)] h-8 w-10 text-[#6E655E]/28 sm:left-[calc(50%-138px)] sm:h-9 sm:w-12"
            >
              <path
                d="M6 8C14 24 28 28 46 24"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M40 19L47 24L41 30"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <button
              type="button"
              onClick={onLeaveNote}
              className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-md border border-[#2C2825] bg-[#2C2825] px-6 py-3 text-sm font-semibold text-[#FAF6EE] shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#3B3632] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C2825] sm:text-base"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              <span>{hero.ctaLabel}</span>
            </button>

            {/* Subtle pen/sketch doodle to the right of CTA */}
            <svg
              aria-hidden="true"
              viewBox="0 0 48 48"
              fill="none"
              className="pointer-events-none absolute top-2 right-[calc(50%-118px)] h-7 w-7 rotate-12 text-[#6E655E]/24 sm:right-[calc(50%-132px)] sm:h-8 sm:w-8"
            >
              <path
                d="M12 36L16 24L34 6L42 14L24 32L12 36Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M29 11L37 19" stroke="currentColor" strokeWidth="1.8" />
            </svg>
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
                {letter.cardTitle}
              </span>
              <span className="mt-1 block font-hand text-[14px] leading-tight text-[#6E655E]">
                {letter.cardCta}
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
                {guidelines.cardTitle}
              </span>
              <span className="mt-1 block font-hand text-[14px] leading-tight text-[#6E655E]">
                {guidelines.cardCta}
              </span>
            </button>
          </div>
        </motion.div>
      </header>

      <InfoPaperModal paper={openPaper} onClose={() => setOpenPaper(null)} />
    </>
  );
}
