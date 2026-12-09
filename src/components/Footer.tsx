import { Link } from 'react-router-dom';
import { WALL_CONTENT } from '../config/wallContent';

export function Footer() {
  const { footer } = WALL_CONTENT;

  return (
    <footer className="mt-16 border-t border-[#2C2825]/10 py-8 text-center">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <p className="font-hand text-lg text-[#4A433D]">{footer.quote}</p>
        <p className="mt-1 text-xs text-[#6E655E]">
          {footer.creditPrefix}{' '}
          <span className="font-medium text-[#2C2825]">{footer.authorName}</span>{' '}
          {footer.creditSuffix}
        </p>
        <div className="mt-4">
          <Link
            to="/admin"
            className="text-[11px] text-[#6E655E]/70 underline-offset-2 hover:text-[#2C2825] hover:underline"
          >
            {footer.adminLinkLabel}
          </Link>
        </div>
      </div>
    </footer>
  );
}
