-- ============================================================
-- THE WALL — Initial Database Schema & Row Level Security
-- ============================================================

-- Enable pgcrypto if not already enabled (for gen_random_uuid)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Notes Table
-- Strictly stores NO IP addresses, NO user IDs, NO fingerprints,
-- and NO persistent anonymous identifiers.
CREATE TABLE IF NOT EXISTS public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  author_name TEXT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT true,
  color TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'pending',

  CONSTRAINT notes_content_length CHECK (
    char_length(btrim(content)) >= 1 AND char_length(content) <= 500
  ),
  CONSTRAINT notes_author_name_length CHECK (
    author_name IS NULL OR (char_length(btrim(author_name)) >= 1 AND char_length(btrim(author_name)) <= 40)
  ),
  CONSTRAINT notes_allowed_colors CHECK (
    color IN ('yellow', 'pink', 'blue', 'green', 'lavender')
  ),
  CONSTRAINT notes_allowed_status CHECK (
    status IN ('pending', 'approved', 'hidden')
  ),
  CONSTRAINT notes_identity_consistency CHECK (
    (is_anonymous = true AND author_name IS NULL) OR (is_anonymous = false)
  )
);

-- Indexes for fast wall queries & moderation queue
CREATE INDEX IF NOT EXISTS idx_notes_status_created_at
  ON public.notes (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notes_created_at
  ON public.notes (created_at DESC);

-- 2. Note Reports Table
CREATE TABLE IF NOT EXISTS public.note_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id UUID NOT NULL REFERENCES public.notes(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved BOOLEAN NOT NULL DEFAULT false,

  CONSTRAINT note_reports_allowed_reason CHECK (
    reason IN ('spam', 'harassment', 'personal_info', 'inappropriate', 'other')
  ),
  CONSTRAINT note_reports_details_length CHECK (
    details IS NULL OR char_length(btrim(details)) <= 300
  )
);

CREATE INDEX IF NOT EXISTS idx_note_reports_unresolved
  ON public.note_reports (resolved, note_id, created_at DESC);

-- 3. Ephemeral Rate-Limit Buckets (unlinked from notes for anonymity)
CREATE TABLE IF NOT EXISTS public.rate_limit_buckets (
  bucket_key TEXT PRIMARY KEY,
  request_count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Row Level Security (RLS)
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.note_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limit_buckets ENABLE ROW LEVEL SECURITY;

-- Public visitors can ONLY read approved notes.
-- Public visitors have NO direct INSERT, UPDATE, or DELETE access;
-- all writes go through validated Edge Functions.
DROP POLICY IF EXISTS "Public can read approved notes" ON public.notes;
CREATE POLICY "Public can read approved notes"
  ON public.notes
  FOR SELECT
  TO anon, authenticated
  USING (status = 'approved');

-- Note: note_reports and rate_limit_buckets intentionally have no public
-- RLS policies, making them inaccessible to anon/authenticated clients
-- and accessible only via Edge Functions using the service_role key.

-- 5. Enable Supabase Realtime for approved notes updates
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'notes'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notes;
  END IF;
END $$;
