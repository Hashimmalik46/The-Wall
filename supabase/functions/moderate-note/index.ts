import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { ALLOWED_COLORS, isValidUuid, type NoteColor } from '../_shared/validation.ts';

type ModerateAction =
  | 'list'
  | 'export'
  | 'create_faculty'
  | 'approve'
  | 'hide'
  | 'delete'
  | 'dismiss_reports'
  | 'pin'
  | 'unpin';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

function decodeBase64ToBytes(base64Input: string): Uint8Array {
  const cleaned = base64Input.includes(',') ? base64Input.split(',')[1] : base64Input;
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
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

  // 1. Verify Bearer JWT
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return jsonResponse({ error: 'Authentication required.' }, 401);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) {
    return jsonResponse({ error: 'Invalid or expired session.' }, 401);
  }

  // 2. Verify administrator authorization
  const user = userData.user;
  const adminEmailsEnv = Deno.env.get('ADMIN_EMAILS') ?? '';
  const allowedEmails = adminEmailsEnv
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const isRoleAdmin = user.app_metadata?.role === 'admin';
  const isEmailAdmin =
    typeof user.email === 'string' && allowedEmails.includes(user.email.toLowerCase());

  if (!isRoleAdmin && !isEmailAdmin) {
    return jsonResponse({ error: 'Forbidden: administrator access required.' }, 403);
  }

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const action = payload.action as ModerateAction;
  if (
    ![
      'list',
      'export',
      'create_faculty',
      'approve',
      'hide',
      'delete',
      'dismiss_reports',
      'pin',
      'unpin',
    ].includes(action)
  ) {
    return jsonResponse({ error: 'Unsupported moderation action.' }, 400);
  }

  // 3. Handle export (all approved notes for keepsake archive)
  if (action === 'export') {
    const { data: approvedNotes, error: exportError } = await supabase
      .from('notes')
      .select('id, content, author_name, is_anonymous, color, tag, is_pinned, is_faculty, image_url, created_at')
      .eq('status', 'approved')
      .order('created_at', { ascending: true });

    if (exportError) {
      return jsonResponse({ error: 'Failed to export notes.' }, 500);
    }

    return jsonResponse({ notes: approvedNotes ?? [] }, 200);
  }

  // 3b. Handle creating a faculty handwritten note (uploads image + inserts approved note)
  if (action === 'create_faculty') {
    const facultyName =
      typeof payload.facultyName === 'string' ? payload.facultyName.trim() : '';
    if (!facultyName || facultyName.length > 60) {
      return jsonResponse(
        { error: 'Faculty name is required (max 60 characters).' },
        400,
      );
    }

    const caption =
      typeof payload.caption === 'string'
        ? payload.caption.replace(/\r\n/g, '\n').trim()
        : '';
    if (caption.length > 500) {
      return jsonResponse({ error: 'Caption must be 500 characters or fewer.' }, 400);
    }

    const color =
      typeof payload.color === 'string' &&
      ALLOWED_COLORS.includes(payload.color as NoteColor)
        ? (payload.color as NoteColor)
        : 'yellow';

    const isPinned = Boolean(payload.isPinned);

    const mimeType = typeof payload.mimeType === 'string' ? payload.mimeType : '';
    if (!ALLOWED_MIME_TYPES.includes(mimeType as (typeof ALLOWED_MIME_TYPES)[number])) {
      return jsonResponse({ error: 'Image must be JPEG, PNG, or WebP.' }, 400);
    }

    const imageBase64 =
      typeof payload.imageBase64 === 'string' ? payload.imageBase64 : '';
    if (!imageBase64) {
      return jsonResponse({ error: 'Please select an image to upload.' }, 400);
    }

    let bytes: Uint8Array;
    try {
      bytes = decodeBase64ToBytes(imageBase64);
    } catch {
      return jsonResponse({ error: 'Invalid image data.' }, 400);
    }

    if (bytes.byteLength === 0 || bytes.byteLength > MAX_IMAGE_BYTES) {
      return jsonResponse({ error: 'Image must be under 4 MB.' }, 400);
    }

    const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
    const filePath = `${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('faculty-notes')
      .upload(filePath, bytes, {
        contentType: mimeType,
        upsert: false,
      });

    if (uploadError) {
      return jsonResponse({ error: 'Failed to upload image to storage.' }, 500);
    }

    const { data: publicUrlData } = supabase.storage
      .from('faculty-notes')
      .getPublicUrl(filePath);

    const { data: insertedNote, error: insertError } = await supabase
      .from('notes')
      .insert({
        content: caption,
        author_name: facultyName,
        is_anonymous: false,
        color,
        is_pinned: isPinned,
        is_faculty: true,
        image_url: publicUrlData.publicUrl,
        status: 'approved',
      })
      .select('id, content, author_name, is_anonymous, color, tag, is_pinned, is_faculty, image_url, created_at, status')
      .single();

    if (insertError || !insertedNote) {
      await supabase.storage.from('faculty-notes').remove([filePath]);
      return jsonResponse({ error: 'Failed to save faculty note.' }, 500);
    }

    return jsonResponse({ note: insertedNote }, 201);
  }

  // 4. Handle list
  if (action === 'list') {
    const filter = typeof payload.filter === 'string' ? payload.filter : 'pending';

    const { count: unresolvedCount } = await supabase
      .from('note_reports')
      .select('id', { count: 'exact', head: true })
      .eq('resolved', false);

    if (filter === 'reported') {
      const { data: reports, error: reportsError } = await supabase
        .from('note_reports')
        .select(
          'id, note_id, reason, details, created_at, resolved, notes (id, content, author_name, is_anonymous, color, tag, is_pinned, is_faculty, image_url, created_at, status)',
        )
        .eq('resolved', false)
        .order('created_at', { ascending: false })
        .limit(100);

      if (reportsError) {
        return jsonResponse({ error: 'Failed to load reported notes.' }, 500);
      }

      return jsonResponse(
        { reports: reports ?? [], unresolvedReportCount: unresolvedCount ?? 0 },
        200,
      );
    }

    let query = supabase
      .from('notes')
      .select('id, content, author_name, is_anonymous, color, tag, is_pinned, is_faculty, image_url, created_at, status')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(200);

    if (filter !== 'all') {
      const validStatus = ['pending', 'approved', 'hidden'].includes(filter) ? filter : 'pending';
      query = query.eq('status', validStatus);
    }

    const { data: notes, error: notesError } = await query;

    if (notesError) {
      return jsonResponse({ error: 'Failed to load notes.' }, 500);
    }

    return jsonResponse(
      { notes: notes ?? [], unresolvedReportCount: unresolvedCount ?? 0 },
      200,
    );
  }

  // 4. Validate noteId for mutating actions
  const noteId = typeof payload.noteId === 'string' ? payload.noteId.trim() : '';
  if (!isValidUuid(noteId)) {
    return jsonResponse({ error: 'Invalid note ID.' }, 400);
  }

  if (action === 'approve' || action === 'hide') {
    const nextStatus = action === 'approve' ? 'approved' : 'hidden';
    const { data: updated, error: updateError } = await supabase
      .from('notes')
      .update({ status: nextStatus })
      .eq('id', noteId)
      .select('id, content, author_name, is_anonymous, color, tag, is_pinned, created_at, status')
      .single();

    if (updateError || !updated) {
      return jsonResponse({ error: 'Failed to update note status.' }, 500);
    }

    if (action === 'hide') {
      await supabase
        .from('note_reports')
        .update({ resolved: true })
        .eq('note_id', noteId)
        .eq('resolved', false);
    }

    return jsonResponse({ note: updated }, 200);
  }

  if (action === 'pin' || action === 'unpin') {
    const { data: updated, error: pinError } = await supabase
      .from('notes')
      .update({ is_pinned: action === 'pin' })
      .eq('id', noteId)
      .select('id, content, author_name, is_anonymous, color, tag, is_pinned, created_at, status')
      .single();

    if (pinError || !updated) {
      return jsonResponse({ error: 'Failed to update pin status.' }, 500);
    }

    return jsonResponse({ note: updated }, 200);
  }

  if (action === 'dismiss_reports') {
    const { error: dismissError } = await supabase
      .from('note_reports')
      .update({ resolved: true })
      .eq('note_id', noteId)
      .eq('resolved', false);

    if (dismissError) {
      return jsonResponse({ error: 'Failed to dismiss reports.' }, 500);
    }

    return jsonResponse({ success: true }, 200);
  }

  if (action === 'delete') {
    const { data: targetNote } = await supabase
      .from('notes')
      .select('image_url')
      .eq('id', noteId)
      .maybeSingle();

    const { error: deleteError } = await supabase.from('notes').delete().eq('id', noteId);
    if (deleteError) {
      return jsonResponse({ error: 'Failed to delete note.' }, 500);
    }

    if (targetNote?.image_url && typeof targetNote.image_url === 'string') {
      const marker = '/faculty-notes/';
      const idx = targetNote.image_url.indexOf(marker);
      if (idx !== -1) {
        const filePath = decodeURIComponent(targetNote.image_url.slice(idx + marker.length));
        if (filePath) {
          await supabase.storage.from('faculty-notes').remove([filePath]);
        }
      }
    }

    return jsonResponse({ success: true }, 200);
  }

  return jsonResponse({ error: 'Unsupported moderation action.' }, 400);
});
