-- ============================================================
-- THE WALL — Faculty Handwritten Notes & Storage Bucket
-- ============================================================

-- 1. Add image_url and is_faculty columns to notes
ALTER TABLE public.notes
  ADD COLUMN IF NOT EXISTS image_url TEXT NULL,
  ADD COLUMN IF NOT EXISTS is_faculty BOOLEAN NOT NULL DEFAULT false;

-- 2. Update content length constraint:
--    Regular batch notes require 1..1500 chars;
--    Faculty photo notes may have an optional caption (0..500 chars).
ALTER TABLE public.notes
  DROP CONSTRAINT IF EXISTS notes_content_length;

ALTER TABLE public.notes
  ADD CONSTRAINT notes_content_length CHECK (
    (is_faculty = false AND char_length(btrim(content)) >= 1 AND char_length(content) <= 1500)
    OR
    (is_faculty = true AND char_length(content) <= 500)
  );

-- 3. Ensure faculty notes always have an image_url and regular notes never do
ALTER TABLE public.notes
  DROP CONSTRAINT IF EXISTS notes_faculty_image;

ALTER TABLE public.notes
  ADD CONSTRAINT notes_faculty_image CHECK (
    (is_faculty = false AND image_url IS NULL)
    OR
    (is_faculty = true AND image_url IS NOT NULL)
  );

CREATE INDEX IF NOT EXISTS idx_notes_faculty_status_created_at
  ON public.notes (is_faculty, status, is_pinned DESC, created_at DESC);

-- 4. Create public-read Storage bucket for faculty handwritten note photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('faculty-notes', 'faculty-notes', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public visitors to view faculty note images;
-- uploads and deletions happen strictly via moderate-note Edge Function (service_role).
DROP POLICY IF EXISTS "Public can view faculty note images" ON storage.objects;
CREATE POLICY "Public can view faculty note images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'faculty-notes');
