import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import {
  ALLOWED_REPORT_REASONS,
  hashForRateLimit,
  isValidUuid,
  MAX_REPORT_DETAILS_LENGTH,
  type ReportReason,
} from '../_shared/validation.ts';

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REPORTS = 12;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: 'Server configuration error.' }, 500);
  }

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const noteId = typeof payload.note_id === 'string' ? payload.note_id.trim() : '';
  if (!isValidUuid(noteId)) {
    return jsonResponse({ error: 'Invalid note reference.' }, 400);
  }

  if (
    typeof payload.reason !== 'string' ||
    !ALLOWED_REPORT_REASONS.includes(payload.reason as ReportReason)
  ) {
    return jsonResponse({ error: 'Please select a valid report reason.' }, 400);
  }

  let details: string | null = null;
  if (payload.details !== undefined && payload.details !== null) {
    if (typeof payload.details !== 'string') {
      return jsonResponse({ error: 'Report details must be text.' }, 400);
    }
    const trimmed = payload.details.trim();
    if (trimmed.length > MAX_REPORT_DETAILS_LENGTH) {
      return jsonResponse(
        { error: `Details must be ${MAX_REPORT_DETAILS_LENGTH} characters or fewer.` },
        400,
      );
    }
    details = trimmed.length > 0 ? trimmed : null;
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  // Rate limit reports
  const salt = Deno.env.get('RATE_LIMIT_SALT') ?? 'the-wall-default-salt';
  const bucketKey = await hashForRateLimit(req, 'report', salt);
  const now = new Date();

  const { data: existingBucket } = await supabase
    .from('rate_limit_buckets')
    .select('bucket_key, request_count, window_start')
    .eq('bucket_key', bucketKey)
    .maybeSingle();

  if (existingBucket) {
    const windowAgeMs = now.getTime() - new Date(existingBucket.window_start).getTime();
    if (windowAgeMs < RATE_LIMIT_WINDOW_MS) {
      if (existingBucket.request_count >= RATE_LIMIT_MAX_REPORTS) {
        return jsonResponse(
          { error: 'Too many reports submitted recently. Please wait a few minutes.' },
          429,
        );
      }
      await supabase
        .from('rate_limit_buckets')
        .update({ request_count: existingBucket.request_count + 1 })
        .eq('bucket_key', bucketKey);
    } else {
      await supabase
        .from('rate_limit_buckets')
        .update({ request_count: 1, window_start: now.toISOString() })
        .eq('bucket_key', bucketKey);
    }
  } else {
    await supabase.from('rate_limit_buckets').insert({
      bucket_key: bucketKey,
      request_count: 1,
      window_start: now.toISOString(),
    });
  }

  // Ensure target note exists and is currently approved
  const { data: targetNote } = await supabase
    .from('notes')
    .select('id, status')
    .eq('id', noteId)
    .maybeSingle();

  if (!targetNote || targetNote.status !== 'approved') {
    return jsonResponse({ error: 'Note not found.' }, 404);
  }

  const { error: insertError } = await supabase.from('note_reports').insert({
    note_id: noteId,
    reason: payload.reason,
    details,
  });

  if (insertError) {
    return jsonResponse({ error: 'Unable to submit report right now.' }, 500);
  }

  return jsonResponse({ success: true }, 201);
});
