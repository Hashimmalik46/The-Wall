-- ============================================================
-- THE WALL — Add optional note tags & admin-pinned notes
-- ============================================================

ALTER TABLE public.notes
  ADD COLUMN IF NOT EXISTS tag TEXT NULL,
  ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.notes
  DROP CONSTRAINT IF EXISTS notes_allowed_tags;

ALTER TABLE public.notes
  ADD CONSTRAINT notes_allowed_tags CHECK (
    tag IS NULL OR tag IN ('memory', 'confession', 'shoutout', 'inside_joke')
  );

CREATE INDEX IF NOT EXISTS idx_notes_status_pinned_created_at
  ON public.notes (status, is_pinned DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notes_tag
  ON public.notes (tag)
  WHERE tag IS NOT NULL;
