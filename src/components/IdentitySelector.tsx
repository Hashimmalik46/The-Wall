import { EyeOff, User } from 'lucide-react';
import { MAX_AUTHOR_NAME_LENGTH } from '../lib/validation';

interface IdentitySelectorProps {
  isAnonymous: boolean;
  authorName: string;
  onToggleAnonymous: (anonymous: boolean) => void;
  onChangeAuthorName: (name: string) => void;
}

export function IdentitySelector({
  isAnonymous,
  authorName,
  onToggleAnonymous,
  onChangeAuthorName,
}: IdentitySelectorProps) {
  return (
    <div>
      <span className="block text-xs font-semibold tracking-wide text-[#4A433D]">
        Identity
      </span>

      <div className="mt-2 grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Note identity">
        <button
          type="button"
          role="radio"
          aria-checked={isAnonymous}
          onClick={() => onToggleAnonymous(true)}
          className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2C2825] ${
            isAnonymous
              ? 'border-[#2C2825] bg-[#2C2825] text-[#FAF6EE]'
              : 'border-[#2C2825]/18 bg-white text-[#4A433D] hover:bg-[#FAF6EE]'
          }`}
        >
          <EyeOff className="h-4 w-4" aria-hidden="true" />
          <span>Anonymous</span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={!isAnonymous}
          onClick={() => onToggleAnonymous(false)}
          className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2C2825] ${
            !isAnonymous
              ? 'border-[#2C2825] bg-[#2C2825] text-[#FAF6EE]'
              : 'border-[#2C2825]/18 bg-white text-[#4A433D] hover:bg-[#FAF6EE]'
          }`}
        >
          <User className="h-4 w-4" aria-hidden="true" />
          <span>With my name</span>
        </button>
      </div>

      {isAnonymous ? (
        <p className="mt-2 text-xs text-[#6E655E]">
          Your note will show “Anonymous”. No name, account, or identifier is attached to it.
        </p>
      ) : (
        <div className="mt-3">
          <label htmlFor="author-display-name" className="sr-only">
            Display name (optional)
          </label>
          <input
            id="author-display-name"
            type="text"
            value={authorName}
            onChange={(e) => onChangeAuthorName(e.target.value)}
            maxLength={MAX_AUTHOR_NAME_LENGTH}
            placeholder="Your name or nickname (optional)"
            className="w-full rounded-md border border-[#2C2825]/20 bg-white px-3.5 py-2.5 text-sm text-[#2C2825] placeholder:text-[#6E655E]/70 focus:border-[#2C2825] focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
