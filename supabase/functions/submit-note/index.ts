import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import {
  ALLOWED_COLORS,
  ALLOWED_TAGS,
  hashForRateLimit,
  MAX_AUTHOR_NAME_LENGTH,
  MAX_CONTENT_LENGTH,
  type NoteColor,
  type NoteTag,
} from '../_shared/validation.ts';

const BURST_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const BURST_MAX_REQUESTS = 5;
const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const DAILY_MAX_REQUESTS = 15;

async function enforceRateLimit(
  // deno-lint-ignore no-explicit-any
  supabase: any,
  bucketKey: string,
  windowMs: number,
  maxRequests: number,
  now: Date,
): Promise<boolean> {
  const { data: existingBucket } = await supabase
    .from('rate_limit_buckets')
    .select('bucket_key, request_count, window_start')
    .eq('bucket_key', bucketKey)
    .maybeSingle();

  if (existingBucket) {
    const windowAgeMs = now.getTime() - new Date(existingBucket.window_start).getTime();
    if (windowAgeMs < windowMs) {
      if (existingBucket.request_count >= maxRequests) {
        return false;
      }
      await supabase
        .from('rate_limit_buckets')
        .update({ request_count: existingBucket.request_count + 1 })
        .eq('bucket_key', bucketKey);
      return true;
    }
    await supabase
      .from('rate_limit_buckets')
      .update({ request_count: 1, window_start: now.toISOString() })
      .eq('bucket_key', bucketKey);
    return true;
  }

  await supabase.from('rate_limit_buckets').insert({
    bucket_key: bucketKey,
    request_count: 1,
    window_start: now.toISOString(),
  });
  return true;
}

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

  // 1. Honeypot check
  if (typeof payload.website === 'string' && payload.website.trim().length > 0) {
    return jsonResponse({ error: 'Submission rejected.' }, 400);
  }

  // 2. Anti-bot verification (Turnstile if configured, otherwise built-in challenge)
  const turnstileSecret = Deno.env.get('TURNSTILE_SECRET_KEY');
  if (turnstileSecret) {
    const token = typeof payload.turnstileToken === 'string' ? payload.turnstileToken : '';
    if (!token) {
      return jsonResponse({ error: 'Please complete the human verification check.' }, 400);
    }
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: turnstileSecret,
        response: token,
      }),
    });
    const verifyData = (await verifyRes.json()) as { success?: boolean };
    if (!verifyData.success) {
      return jsonResponse({ error: 'Human verification failed. Please try again.' }, 400);
    }
  } else {
    const challenge = payload.humanCheck as
      | { a?: unknown; b?: unknown; answer?: unknown }
      | undefined;
    const a = Number(challenge?.a);
    const b = Number(challenge?.b);
    const answer = Number(challenge?.answer);
    if (
      !Number.isInteger(a) ||
      !Number.isInteger(b) ||
      !Number.isInteger(answer) ||
      a < 1 ||
      a > 20 ||
      b < 1 ||
      b > 20 ||
      a + b !== answer
    ) {
      return jsonResponse({ error: 'Please answer the verification question correctly.' }, 400);
    }
  }

  // 3. Validate note content
  if (typeof payload.content !== 'string') {
    return jsonResponse({ error: 'Note content is required.' }, 400);
  }
  const normalizedContent = payload.content.replace(/\r\n/g, '\n');
  const trimmedContent = normalizedContent.trim();
  if (trimmedContent.length === 0) {
    return jsonResponse({ error: 'Your note cannot be empty.' }, 400);
  }
  if (normalizedContent.length > MAX_CONTENT_LENGTH) {
    return jsonResponse(
      { error: `Note must be ${MAX_CONTENT_LENGTH} characters or fewer.` },
      400,
    );
  }

  // 4. Validate color
  if (
    typeof payload.color !== 'string' ||
    !ALLOWED_COLORS.includes(payload.color as NoteColor)
  ) {
    return jsonResponse({ error: 'Please choose a valid sticky note colour.' }, 400);
  }
  const color = payload.color as NoteColor;

  // 4b. Validate optional tag
  let tag: NoteTag | null = null;
  if (payload.tag !== undefined && payload.tag !== null && payload.tag !== '') {
    if (
      typeof payload.tag !== 'string' ||
      !ALLOWED_TAGS.includes(payload.tag as NoteTag)
    ) {
      return jsonResponse({ error: 'Please choose a valid note tag.' }, 400);
    }
    tag = payload.tag as NoteTag;
  }

  // 5. Validate identity & enforce strict anonymity
  if (typeof payload.is_anonymous !== 'boolean') {
    return jsonResponse({ error: 'Invalid identity selection.' }, 400);
  }

  let isAnonymous = payload.is_anonymous;
  let authorName: string | null = null;

  if (!isAnonymous) {
    if (payload.author_name !== undefined && payload.author_name !== null) {
      if (typeof payload.author_name !== 'string') {
        return jsonResponse({ error: 'Display name must be text.' }, 400);
      }
      const trimmedName = payload.author_name.trim();
      if (trimmedName.length > MAX_AUTHOR_NAME_LENGTH) {
        return jsonResponse(
          { error: `Display name must be ${MAX_AUTHOR_NAME_LENGTH} characters or fewer.` },
          400,
        );
      }
      if (trimmedName.length > 0) {
        authorName = trimmedName;
      } else {
        // Optional display name left blank -> treat as anonymous
        isAnonymous = true;
        authorName = null;
      }
    } else {
      isAnonymous = true;
      authorName = null;
    }
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  // 6. Rate limiting (daily-salted hash, never stored on notes)
  const salt = Deno.env.get('RATE_LIMIT_SALT') ?? 'the-wall-default-salt';
  const now = new Date();

  const burstKey = await hashForRateLimit(req, 'submit-burst', salt);
  const burstAllowed = await enforceRateLimit(
    supabase,
    burstKey,
    BURST_WINDOW_MS,
    BURST_MAX_REQUESTS,
    now,
  );
  if (!burstAllowed) {
    return jsonResponse(
      { error: 'You are posting too quickly. Please wait a few minutes and try again.' },
      429,
    );
  }

  const dailyKey = await hashForRateLimit(req, 'submit-daily', salt);
  const dailyAllowed = await enforceRateLimit(
    supabase,
    dailyKey,
    DAILY_WINDOW_MS,
    DAILY_MAX_REQUESTS,
    now,
  );
  if (!dailyAllowed) {
    return jsonResponse(
      { error: 'Daily note limit reached. Please come back tomorrow!' },
      429,
    );
  }

  // 7. Duplicate submission prevention (same content in last 5 minutes)
  const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000).toISOString();
  const { data: duplicateNote } = await supabase
    .from('notes')
    .select('id')
    .eq('content', normalizedContent)
    .gte('created_at', fiveMinutesAgo)
    .limit(1)
    .maybeSingle();

  if (duplicateNote) {
    return jsonResponse(
      { error: 'This exact note was just submitted. No need to post it twice!' },
      409,
    );
  }

  // 8. Insert note (strictly no IP, user ID, or fingerprint stored)
  const autoApprove = Deno.env.get('AUTO_APPROVE_NOTES') === 'true';
  const status = autoApprove ? 'approved' : 'pending';

  const { data: insertedNote, error: insertError } = await supabase
    .from('notes')
    .insert({
      content: normalizedContent,
      author_name: authorName,
      is_anonymous: isAnonymous,
      color,
      tag,
      is_faculty: false,
      image_url: null,
      status,
    })
    .select('id, content, author_name, is_anonymous, color, tag, is_pinned, is_faculty, image_url, created_at, status')
    .single();

  if (insertError || !insertedNote) {
    return jsonResponse({ error: 'Could not save your note right now. Please try again.' }, 500);
  }

  return jsonResponse({ note: insertedNote }, 201);
});
