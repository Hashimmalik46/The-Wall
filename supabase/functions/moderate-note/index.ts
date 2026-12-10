import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { isValidUuid } from '../_shared/validation.ts';

type ModerateAction =
  | 'list'
  | 'export'
  | 'approve'
  | 'hide'
  | 'delete'
  | 'dismiss_reports'
  | 'pin'
  | 'unpin';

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
      .select('id, content, author_name, is_anonymous, color, tag, is_pinned, created_at')
      .eq('status', 'approved')
      .order('created_at', { ascending: true });

    if (exportError) {
      return jsonResponse({ error: 'Failed to export notes.' }, 500);
    }

    return jsonResponse({ notes: approvedNotes ?? [] }, 200);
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
          'id, note_id, reason, details, created_at, resolved, notes (id, content, author_name, is_anonymous, color, tag, is_pinned, created_at, status)',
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
      .select('id, content, author_name, is_anonymous, color, tag, is_pinned, created_at, status')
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
    const { error: deleteError } = await supabase.from('notes').delete().eq('id', noteId);
    if (deleteError) {
      return jsonResponse({ error: 'Failed to delete note.' }, 500);
    }

    return jsonResponse({ success: true }, 200);
  }

  return jsonResponse({ error: 'Unsupported moderation action.' }, 400);
});
