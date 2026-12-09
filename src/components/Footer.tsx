import { WALL_CONTENT } from '../config/wallContent';

export function Footer() {
  const { footer } = WALL_CONTENT;

  return (
    <footer className="mt-16 border-t border-[#2C2825]/10 py-8 text-center">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <p className="font-hand text-lg text-[#4A433D]">{footer.quote}</p>
        <p className="mt-1 text-xs text-[#6E655E]">
          {footer.creditPrefix}{' '}
          <a
            href={footer.authorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#2C2825] underline decoration-[#2C2825]/30 underline-offset-2 transition-colors hover:decoration-[#2C2825]"
          >
            {footer.authorName}
          </a>{' '}
          {footer.creditSuffix}
        </p>
      </div>
    </footer>
  );
}
