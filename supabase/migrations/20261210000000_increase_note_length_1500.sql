-- ============================================================
-- THE WALL — Increase max note content length from 500 to 1500
-- ============================================================

ALTER TABLE public.notes
  DROP CONSTRAINT IF EXISTS notes_content_length;

ALTER TABLE public.notes
  ADD CONSTRAINT notes_content_length CHECK (
    char_length(btrim(content)) >= 1 AND char_length(content) <= 1500
  );
