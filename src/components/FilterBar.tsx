import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  GraduationCap,
  History,
  Shuffle,
  SlidersHorizontal,
  StickyNote,
  X,
} from 'lucide-react';
import { WALL_CONTENT } from '../config/wallContent';
import { getNoteTagLabel, NOTE_TAGS } from '../lib/validation';
import type { NoteTag, WallFilter, WallSection } from '../types/note';

interface FilterBarProps {
  section: WallSection;
  onChangeSection: (section: WallSection) => void;
  activeFilter: WallFilter;
  onChangeFilter: (filter: WallFilter) => void;
  selectedTag: NoteTag | null;
  onChangeTag: (tag: NoteTag | null) => void;
  onReshuffle: () => void;
  noteCount: number;
  loading?: boolean;
}

export function FilterBar({
  section,
  onChangeSection,
  activeFilter,
  onChangeFilter,
  selectedTag,
  onChangeTag,
  onReshuffle,
  noteCount,
  loading = false,
}: FilterBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [menuOpen]);

  const sortLabel =
    activeFilter === 'latest'
      ? 'Latest'
      : activeFilter === 'oldest'
        ? 'Oldest'
        : 'Random';
  const activeTagLabel = section === 'batch' ? getNoteTagLabel(selectedTag) : null;
  const hasCustomFilter = activeFilter !== 'latest' || Boolean(activeTagLabel);

  return (
    <div className="mx-auto mb-6 max-w-7xl space-y-3 px-4 sm:mb-7 sm:px-6 lg:px-8">
      {/* Clean Underline Section Tabs */}
      <div className="flex justify-center border-b border-[#2C2825]/10">
        <div className="flex gap-6 sm:gap-8" role="tablist" aria-label="Wall sections">
          <button
            type="button"
            role="tab"
            aria-selected={section === 'batch'}
            onClick={() => {
              onChangeSection('batch');
              setMenuOpen(false);
            }}
            className={`-mb-px inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border-b-2 px-1 pb-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C2825] ${
              section === 'batch'
                ? 'border-[#2C2825] text-[#2C2825]'
                : 'border-transparent text-[#6E655E] hover:text-[#2C2825]'
            }`}
          >
            <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{WALL_CONTENT.tabs.batch}</span>
            {section === 'batch' && !loading && noteCount > 0 && (
              <span className="rounded-full bg-[#2C2825]/8 px-1.5 py-0.5 text-[11px] font-medium text-[#6E655E]">
                {noteCount}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={section === 'faculty'}
            onClick={() => {
              onChangeSection('faculty');
              setMenuOpen(false);
            }}
            className={`-mb-px inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border-b-2 px-1 pb-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2C2825] ${
              section === 'faculty'
                ? 'border-[#2C2825] text-[#2C2825]'
                : 'border-transparent text-[#6E655E] hover:text-[#2C2825]'
            }`}
          >
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            <span>{WALL_CONTENT.tabs.faculty}</span>
            {section === 'faculty' && !loading && noteCount > 0 && (
              <span className="rounded-full bg-[#2C2825]/8 px-1.5 py-0.5 text-[11px] font-medium text-[#6E655E]">
                {noteCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Unified Compact Filters Popover Row */}
      <div ref={popoverRef} className="relative">
        <div className="flex items-center justify-end gap-1.5">
          {activeFilter === 'random' && (
            <button
              type="button"
              onClick={onReshuffle}
              aria-label="Shuffle notes again"
              title="Shuffle again"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#2C2825]/15 bg-[#FFFDF8] text-[#2C2825] shadow-2xs transition-colors hover:border-[#2C2825]/35 active:scale-95"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-md border px-3.5 py-1.5 text-xs font-semibold shadow-2xs transition-colors sm:text-sm ${
              hasCustomFilter
                ? 'border-[#2C2825] bg-[#2C2825] text-[#FAF6EE]'
                : 'border-[#2C2825]/15 bg-[#FFFDF8] text-[#2C2825] hover:border-[#2C2825]/35'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Filters · {sortLabel}
              {activeTagLabel ? `, ${activeTagLabel}` : ''}
            </span>
          </button>
        </div>

        {menuOpen && (
          <div className="absolute top-full right-0 z-30 mt-2 w-full max-w-sm rounded-lg border border-[#2C2825]/15 bg-[#FFFDF8] p-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-[#2C2825]/10 pb-2">
              <span className="text-xs font-bold tracking-wide text-[#2C2825]">
                Sort &amp; Filter
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close filters"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm text-[#6E655E] hover:bg-black/5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3 space-y-3.5">
              <div>
                <span className="block text-[11px] font-semibold text-[#6E655E]">
                  Sort by
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'latest', label: 'Latest', Icon: Clock },
                      { id: 'oldest', label: 'Oldest', Icon: History },
                      { id: 'random', label: 'Random', Icon: Shuffle },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const active = activeFilter === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          if (id === 'random' && activeFilter === 'random') {
                            onReshuffle();
                          } else {
                            onChangeFilter(id);
                          }
                          setMenuOpen(false);
                        }}
                        className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#2C2825] bg-[#2C2825] text-[#FAF6EE]'
                            : 'border-[#2C2825]/15 bg-white text-[#4A433D] hover:border-[#2C2825]/35'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {section === 'batch' && (
                <div>
                  <span className="block text-[11px] font-semibold text-[#6E655E]">
                    Vibe
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onChangeTag(null);
                        setMenuOpen(false);
                      }}
                      className={`min-h-[32px] cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        selectedTag === null
                          ? 'border-[#2C2825] bg-[#2C2825] text-[#FAF6EE]'
                          : 'border-[#2C2825]/15 bg-white text-[#4A433D] hover:border-[#2C2825]/35'
                      }`}
                    >
                      All
                    </button>
                    {NOTE_TAGS.map((tag) => {
                      const active = selectedTag === tag.value;
                      return (
                        <button
                          key={tag.value}
                          type="button"
                          onClick={() => {
                            onChangeTag(active ? null : tag.value);
                            setMenuOpen(false);
                          }}
                          className={`min-h-[32px] cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#2C2825] bg-[#2C2825] text-[#FAF6EE]'
                              : 'border-[#2C2825]/15 bg-white text-[#4A433D] hover:border-[#2C2825]/35'
                          }`}
                        >
                          {tag.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
