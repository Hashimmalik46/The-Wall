import { WALL_CONTENT } from '../config/wallContent';

/**
 * Subtle, non-interactive nostalgic memory elements (illustrated Polaroids & doodles)
 * tucked along the outer edges so real sticky notes stay crisp on all screens.
 */
export function WallBackgroundDecor() {
  const { decor } = WALL_CONTENT;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-35 select-none"
    >
      {/* Mid-Left Polaroid: "good old days" (Golden-hour sunset & hills) */}
      <div className="absolute top-[42%] -left-16 w-32 -rotate-8 rounded-[3px] border border-[#D8CEBC]/75 bg-[#FFFDF8]/60 p-2 pb-5 shadow-xs sm:-left-10 md:-left-6 md:w-36 md:p-2.5 md:pb-6 xl:left-6">
        <span className="note-tape absolute -top-2 left-1/2 h-3.5 w-10 -translate-x-1/2 rotate-2 rounded-[1px] opacity-50" />
        <div className="h-20 w-full overflow-hidden rounded-[2px] md:h-24">
          <svg viewBox="0 0 120 96" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="sunsetSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F6D5A9" />
                <stop offset="65%" stopColor="#F2B8A2" />
                <stop offset="100%" stopColor="#D7B4C4" />
              </linearGradient>
            </defs>
            <rect width="120" height="96" fill="url(#sunsetSky)" />
            <circle cx="84" cy="34" r="13" fill="#FFF3CF" opacity="0.85" />
            <path d="M0 72 Q35 54 68 68 T120 62 V96 H0 Z" fill="#9E8C82" opacity="0.55" />
            <path d="M0 80 Q45 68 85 78 T120 74 V96 H0 Z" fill="#6E615B" opacity="0.5" />
            <path
              d="M28 28 Q32 24 36 28 M36 28 Q40 24 44 28"
              stroke="#5A4E48"
              strokeWidth="1.4"
              fill="none"
              strokeLinecap="round"
              opacity="0.55"
            />
          </svg>
        </div>
        <p className="mt-2 text-center font-hand text-xs text-[#6E655E]/80 md:text-sm">
          {decor.polaroidLeft}
        </p>
      </div>

      {/* Mid-Right Polaroid: "chai breaks" (Steaming chai cup on warm table) */}
      <div className="absolute top-[52%] -right-16 w-32 rotate-6 rounded-[3px] border border-[#D8CEBC]/75 bg-[#FFFDF8]/60 p-2 pb-5 shadow-xs sm:-right-10 md:top-[48%] md:-right-6 md:w-36 md:p-2.5 md:pb-6 xl:right-6">
        <span className="note-tape absolute -top-2 left-1/2 h-3.5 w-10 -translate-x-1/2 -rotate-2 rounded-[1px] opacity-50" />
        <div className="h-20 w-full overflow-hidden rounded-[2px] md:h-24">
          <svg viewBox="0 0 120 96" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <rect width="120" height="96" fill="#EFE2CE" />
            <rect y="66" width="120" height="30" fill="#D4BE9E" />
            {/* Saucer & cup */}
            <ellipse cx="60" cy="68" rx="26" ry="5" fill="#B59B7A" opacity="0.65" />
            <path d="M44 42 H76 L72 66 H48 Z" fill="#C97B4B" opacity="0.85" />
            <path d="M45 45 H75 L73 53 H47 Z" fill="#8C5230" opacity="0.7" />
            {/* Steam */}
            <path
              d="M52 34 Q49 27 53 21 M60 32 Q57 25 61 18 M68 34 Q65 27 69 21"
              stroke="#8C7B6B"
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
              opacity="0.65"
            />
          </svg>
        </div>
        <p className="mt-2 text-center font-hand text-xs text-[#6E655E]/80 md:text-sm">
          {decor.polaroidRight}
        </p>
      </div>

      {/* Lower-Right Polaroid: "attendance?" (Chalkboard 74% & clock) */}
      <div className="absolute right-12 bottom-10 hidden w-32 -rotate-3 rounded-[3px] border border-[#D8CEBC]/70 bg-[#FFFDF8]/55 p-2 pb-5 shadow-xs lg:block xl:right-20">
        <span className="note-tape absolute -top-2 left-1/2 h-3 w-9 -translate-x-1/2 rotate-1 rounded-[1px] opacity-45" />
        <div className="h-20 w-full overflow-hidden rounded-[2px]">
          <svg viewBox="0 0 120 96" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
            <rect width="120" height="96" fill="#3B4D43" />
            <rect x="6" y="6" width="108" height="84" rx="2" fill="none" stroke="#8C6D46" strokeWidth="3" opacity="0.6" />
            <text
              x="60"
              y="52"
              textAnchor="middle"
              fill="#F2EFE4"
              fontSize="24"
              fontFamily="Patrick Hand, cursive"
              opacity="0.85"
            >
              75%
            </text>
            <path
              d="M34 66 H86"
              stroke="#F2EFE4"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.45"
            />
          </svg>
        </div>
        <p className="mt-1.5 text-center font-hand text-xs text-[#6E655E]/80">
          {decor.polaroidBottomRight}
        </p>
      </div>

      {/* Doodle 1: Paper Plane (Bottom-Left) */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="absolute bottom-12 left-3 h-11 w-11 -rotate-12 text-[#6E655E]/22 md:bottom-14 md:left-10 md:h-14 md:w-14 xl:left-20"
      >
        <path
          d="M8 30L56 12L40 52L29 36L8 30Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M56 12L29 36"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Doodle 2: Coffee Cup (Upper-Left) */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="absolute top-12 left-3 h-9 w-9 rotate-6 text-[#6E655E]/20 md:top-64 md:left-12 md:h-11 md:w-11"
      >
        <path
          d="M14 26H42V42C42 48.627 36.627 54 30 54H26C19.373 54 14 48.627 14 42V26Z"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <path
          d="M42 30H46C49.314 30 52 32.686 52 36C52 39.314 49.314 42 46 42H42"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <path
          d="M22 18C22 14 25 14 25 10M30 18C30 14 33 14 33 10"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {/* Doodle 3: Vintage Camera (Upper-Right) */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="absolute top-14 right-3 h-10 w-10 -rotate-6 text-[#6E655E]/20 md:top-72 md:right-12 md:h-12 md:w-12"
      >
        <rect
          x="10"
          y="20"
          width="44"
          height="30"
          rx="5"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <path
          d="M22 20L25 14H39L42 20"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="35" r="8" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="46" cy="27" r="2" fill="currentColor" />
      </svg>

      {/* Doodle 4: Sparkles / Stars (Lower-Left) */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="absolute bottom-36 left-2 h-8 w-8 rotate-12 text-[#6E655E]/20 md:bottom-44 md:left-6 md:h-10 md:w-10 xl:left-16"
      >
        <path
          d="M26 12L29 23L40 26L29 29L26 40L23 29L12 26L23 23L26 12Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M46 38L47.5 43.5L53 45L47.5 46.5L46 52L44.5 46.5L39 45L44.5 43.5L46 38Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>

      {/* Doodle 5: Music Note (Mid-Right Upper) */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="absolute top-[28%] right-2 h-8 w-8 rotate-12 text-[#6E655E]/18 md:top-[30%] md:right-10 md:h-10 md:w-10"
      >
        <path
          d="M24 44V18L48 14V40"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="19" cy="45" r="5" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="43" cy="41" r="5" stroke="currentColor" strokeWidth="2.2" />
      </svg>

      {/* Doodle 6: Tiny Hand-drawn Heart (Bottom-Right) */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="absolute right-3 bottom-20 h-8 w-8 rotate-6 text-[#6E655E]/18 md:right-10 md:bottom-44 md:h-9 md:w-9"
      >
        <path
          d="M32 50C32 50 12 37 12 23C12 16.5 17 12 23 12C27 12 30.2 14.2 32 17.5C33.8 14.2 37 12 41 12C47 12 52 16.5 52 23C52 37 32 50 32 50Z"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
