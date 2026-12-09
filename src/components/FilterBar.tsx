import { Clock, History, Shuffle } from 'lucide-react';
import { NOTE_TAGS } from '../lib/validation';
import type { NoteTag, WallFilter } from '../types/note';

interface FilterBarProps {
  activeFilter: WallFilter;
  onChangeFilter: (filter: WallFilter) => void;
  selectedTag: NoteTag | null;
  onChangeTag: (tag: NoteTag | null) => void;
  onReshuffle: () => void;
  noteCount: number;
}

export function FilterBar({
  activeFilter,
  onChangeFilter,
  selectedTag,
  onChangeTag,
  onReshuffle,
  noteCount,
}: FilterBarProps) {
  return (
    <div className="mx-auto mb-7 max-w-7xl space-y-3 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center rounded-md border border-[#2C2825]/12 bg-[#FFFDF8] p-1 shadow-xs"
          role="tablist"
          aria-label="Sort notes"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'latest'}
            onClick={() => onChangeFilter('latest')}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2C2825] ${
              activeFilter === 'latest'
                ? 'bg-[#2C2825] text-[#FAF6EE]'
                : 'text-[#6E655E] hover:text-[#2C2825]'
            }`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Latest</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'oldest'}
            onClick={() => onChangeFilter('oldest')}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2C2825] ${
              activeFilter === 'oldest'
                ? 'bg-[#2C2825] text-[#FAF6EE]'
                : 'text-[#6E655E] hover:text-[#2C2825]'
            }`}
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Oldest</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'random'}
            onClick={() => {
              if (activeFilter === 'random') {
                onReshuffle();
              } else {
                onChangeFilter('random');
              }
            }}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2C2825] ${
              activeFilter === 'random'
                ? 'bg-[#2C2825] text-[#FAF6EE]'
                : 'text-[#6E655E] hover:text-[#2C2825]'
            }`}
          >
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Random</span>
          </button>
        </div>

        {noteCount > 0 && (
          <p className="text-xs font-medium text-[#6E655E]">
            {noteCount} {noteCount === 1 ? 'note' : 'notes'} on the wall
          </p>
        )}
      </div>

      {/* Tag / Vibe filter pills */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter notes by vibe"
      >
        <button
          type="button"
          onClick={() => onChangeTag(null)}
          className={`min-h-[32px] cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
            selectedTag === null
              ? 'border-[#2C2825] bg-[#2C2825] text-[#FAF6EE]'
              : 'border-[#2C2825]/15 bg-[#FFFDF8] text-[#6E655E] hover:border-[#2C2825]/35 hover:text-[#2C2825]'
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
              onClick={() => onChangeTag(active ? null : tag.value)}
              className={`min-h-[32px] cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#2C2825] bg-[#2C2825] text-[#FAF6EE]'
                  : 'border-[#2C2825]/15 bg-[#FFFDF8] text-[#6E655E] hover:border-[#2C2825]/35 hover:text-[#2C2825]'
              }`}
            >
              {tag.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
