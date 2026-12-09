import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#2C2825]/10 py-8 text-center">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <p className="font-hand text-lg text-[#4A433D]">
          “Made with memories, for the people who made them.”
        </p>
        <p className="mt-1 text-xs text-[#6E655E]">
          Put together by <span className="font-medium text-[#2C2825]">Hashim Malik</span> · One wall. A thousand thoughts.
        </p>
        <div className="mt-4">
          <Link
            to="/admin"
            className="text-[11px] text-[#6E655E]/70 underline-offset-2 hover:text-[#2C2825] hover:underline"
          >
            Moderation
          </Link>
        </div>
      </div>
    </footer>
  );
}
