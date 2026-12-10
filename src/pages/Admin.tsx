import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  Check,
  Download,
  Eye,
  EyeOff,
  Flag,
  GraduationCap,
  Loader2,
  LogOut,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import { CreateFacultyNoteModal } from '../components/CreateFacultyNoteModal';
import { NOTE_COLORS } from '../lib/colors';
import { getFunctionUrl, isSupabaseConfigured, supabase } from '../lib/supabase';
import { formatRelativeTime, getNoteTagLabel } from '../lib/validation';
import type { Note, NoteReport } from '../types/note';

type ModerationTab = 'reported' | 'all' | 'approved' | 'hidden' | 'pending';

const TAB_LABELS: Record<ModerationTab, string> = {
  reported: 'Reported',
  all: 'All Notes',
  approved: 'Approved',
  hidden: 'Hidden',
  pending: 'Pending',
};

export function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(supabase));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<ModerationTab>('all');
  const [notes, setNotes] = useState<Note[]>([]);
  const [reports, setReports] = useState<NoteReport[]>([]);
  const [unresolvedReportCount, setUnresolvedReportCount] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingNote, setViewingNote] = useState<Note | null>(null);
  const [isFacultyModalOpen, setIsFacultyModalOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [modError, setModError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;

    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  const callModerationApi = useCallback(
    async (body: Record<string, unknown>) => {
      if (!session?.access_token) {
        throw new Error('Not authenticated.');
      }
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
      const res = await fetch(getFunctionUrl('moderate-note'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: anonKey,
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(body),
      });

      const data = (await res.json().catch(() => ({}))) as {
        notes?: Note[];
        reports?: NoteReport[];
        unresolvedReportCount?: number;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error ?? 'Moderation request failed.');
      }
      return data;
    },
    [session],
  );

  const fetchQueue = useCallback(async () => {
    if (!session) return;
    setLoadingList(true);
    setModError(null);
    try {
      const data = await callModerationApi({ action: 'list', filter: tab });
      if (typeof data.unresolvedReportCount === 'number') {
        setUnresolvedReportCount(data.unresolvedReportCount);
      }
      if (tab === 'reported') {
        setReports(data.reports ?? []);
      } else {
        setNotes(data.notes ?? []);
      }
    } catch (err) {
      setModError(
        err instanceof Error ? err.message : 'Unable to load moderation queue.',
      );
    } finally {
      setLoadingList(false);
    }
  }, [callModerationApi, session, tab]);

  useEffect(() => {
    if (session) {
      void fetchQueue();
    }
  }, [session, fetchQueue]);

  useEffect(() => {
    if (!viewingNote) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewingNote(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewingNote]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || signingIn) return;
    setSigningIn(true);
    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setAuthError(error.message);
    }
    setSigningIn(false);
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setNotes([]);
    setReports([]);
  };

  const handleModerate = async (
    action: 'approve' | 'hide' | 'delete' | 'dismiss_reports' | 'pin' | 'unpin',
    noteId: string,
  ) => {
    setActionId(noteId);
    setModError(null);
    try {
      await callModerationApi({ action, noteId });
      if (action === 'delete') {
        setViewingNote((prev) => (prev?.id === noteId ? null : prev));
      } else if (action === 'approve' || action === 'hide') {
        const nextStatus = action === 'approve' ? 'approved' : 'hidden';
        setViewingNote((prev) =>
          prev?.id === noteId ? { ...prev, status: nextStatus } : prev,
        );
      } else if (action === 'pin' || action === 'unpin') {
        const nextPinned = action === 'pin';
        setViewingNote((prev) =>
          prev?.id === noteId ? { ...prev, is_pinned: nextPinned } : prev,
        );
      }
      if (tab === 'all') {
        if (action === 'delete') {
          setNotes((prev) => prev.filter((n) => n.id !== noteId));
        } else if (action === 'approve' || action === 'hide') {
          const nextStatus = action === 'approve' ? 'approved' : 'hidden';
          setNotes((prev) =>
            prev.map((n) => (n.id === noteId ? { ...n, status: nextStatus } : n)),
          );
        } else if (action === 'pin' || action === 'unpin') {
          const nextPinned = action === 'pin';
          setNotes((prev) => {
            const updated = prev.map((n) =>
              n.id === noteId ? { ...n, is_pinned: nextPinned } : n,
            );
            return [
              ...updated.filter((n) => n.is_pinned),
              ...updated.filter((n) => !n.is_pinned),
            ];
          });
        }
      } else {
        await fetchQueue();
      }
    } catch (err) {
      setModError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setActionId(null);
    }
  };

  const handleExportKeepsake = async () => {
    if (exporting) return;
    setExporting(true);
    setModError(null);
    try {
      const data = await callModerationApi({ action: 'export' });
      const exportedNotes = data.notes ?? [];
      const lines: string[] = [
        '# THE WALL ’23 — Batch Keepsake',
        `Exported on ${new Date().toLocaleString()} · ${exportedNotes.length} notes`,
        '',
        '---',
        '',
      ];

      for (const n of exportedNotes) {
        const author =
          n.is_anonymous || !n.author_name?.trim() ? 'Anonymous' : n.author_name.trim();
        const dateStr = new Date(n.created_at).toLocaleString();
        const tag = getNoteTagLabel(n.tag);
        const tagText = tag ? ` · #${tag.toLowerCase()}` : '';
        const pinText = n.is_pinned ? ' [Pinned]' : '';
        lines.push(`### — ${author}${pinText}`);
        lines.push(`*${dateStr}${tagText}*`);
        lines.push('');
        lines.push(n.content);
        lines.push('');
        lines.push('---');
        lines.push('');
      }

      const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `the-wall-23-keepsake-${new Date().toISOString().slice(0, 10)}.md`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setModError(err instanceof Error ? err.message : 'Failed to export keepsake.');
    } finally {
      setExporting(false);
    }
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.content.toLowerCase().includes(q) ||
        (n.author_name ?? 'anonymous').toLowerCase().includes(q),
    );
  }, [notes, searchQuery]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return reports;
    return reports.filter((r) => {
      const contentMatch = r.notes?.content.toLowerCase().includes(q);
      const authorMatch = (r.notes?.author_name ?? 'anonymous').toLowerCase().includes(q);
      const reasonMatch = r.reason.toLowerCase().includes(q);
      return Boolean(contentMatch || authorMatch || reasonMatch);
    });
  }, [reports, searchQuery]);

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-sm text-[#6E655E]">
          Configure Supabase environment variables before using moderation.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#2C2825] underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to THE WALL
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6EE] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2C2825]/12 pb-5">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E655E] hover:text-[#2C2825]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to THE WALL
            </Link>
            <h1 className="mt-1 flex items-center gap-2 font-display text-2xl font-bold text-[#2C2825]">
              <Shield className="h-5 w-5" aria-hidden="true" />
              Moderation Queue
            </h1>
          </div>

          {session && (
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-[#6E655E] sm:inline">
                {session.user.email}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#2C2825]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#2C2825] hover:bg-[#FAF6EE]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </header>

        {authLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#6E655E]" />
          </div>
        ) : !session ? (
          <div className="mx-auto mt-12 max-w-sm rounded-lg border border-[#2C2825]/15 bg-[#FFFDF8] p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[#2C2825]">Admin Sign In</h2>
            <p className="mt-1 text-xs text-[#6E655E]">
              Sign in with an authorized moderator account.
            </p>

            <form onSubmit={handleSignIn} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-[#4A433D]"
                >
                  Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#2C2825]/20 bg-white px-3 py-2 text-sm focus:border-[#2C2825] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[#4A433D]"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#2C2825]/20 bg-white px-3 py-2 text-sm focus:border-[#2C2825] focus:outline-none"
                />
              </div>

              {authError && (
                <p role="alert" className="text-xs text-red-700">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="flex min-h-[42px] w-full cursor-pointer items-center justify-center rounded-md bg-[#2C2825] px-4 py-2 text-sm font-semibold text-[#FAF6EE] hover:bg-[#3B3632] disabled:opacity-60"
              >
                {signingIn ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          </div>
        ) : (
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap rounded-md border border-[#2C2825]/12 bg-white p-1">
                {(['all', 'reported', 'approved', 'hidden', 'pending'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      tab === t
                        ? 'bg-[#2C2825] text-[#FAF6EE]'
                        : 'text-[#6E655E] hover:text-[#2C2825]'
                    }`}
                  >
                    <span>{TAB_LABELS[t]}</span>
                    {t === 'reported' && unresolvedReportCount > 0 && (
                      <span
                        className={`inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          tab === 'reported'
                            ? 'bg-rose-500 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {unresolvedReportCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFacultyModalOpen(true)}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md bg-[#2C2825] px-3 py-1.5 text-xs font-semibold text-[#FAF6EE] hover:bg-[#3B3632]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Post Faculty Note</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleExportKeepsake()}
                  disabled={exporting}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-[#2C2825]/18 bg-white px-3 py-1.5 text-xs font-medium text-[#2C2825] hover:bg-[#FAF6EE] disabled:opacity-50"
                >
                  {exporting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>{exporting ? 'Exporting…' : 'Export keepsake'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void fetchQueue()}
                  disabled={loadingList}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-[#2C2825]/18 bg-white px-3 py-1.5 text-xs font-medium text-[#2C2825] hover:bg-[#FAF6EE]"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`}
                  />
                  Refresh
                </button>
              </div>
            </div>

            {/* Search box */}
            <div className="relative mt-4 max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6E655E]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes or names…"
                aria-label="Search notes or names"
                className="w-full rounded-md border border-[#2C2825]/18 bg-white py-2 pr-3 pl-9 text-sm text-[#2C2825] placeholder:text-[#6E655E]/70 focus:border-[#2C2825] focus:outline-none"
              />
            </div>

            {modError && (
              <div
                role="alert"
                className="mt-4 rounded-md border border-red-800/20 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {modError}
              </div>
            )}

            {loadingList ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-[#6E655E]" />
              </div>
            ) : tab === 'reported' ? (
              filteredReports.length === 0 ? (
                <p className="py-16 text-center text-sm text-[#6E655E]">
                  {searchQuery ? 'No matching reports.' : 'No unresolved reports.'}
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {filteredReports.map((rep) => {
                    const target = rep.notes;
                    const palette = target
                      ? NOTE_COLORS[target.color] ?? NOTE_COLORS.yellow
                      : NOTE_COLORS.yellow;

                    return (
                      <div
                        key={rep.id}
                        className="rounded-md border border-[#2C2825]/15 bg-white p-4 shadow-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/8 pb-2.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                            <Flag className="h-3.5 w-3.5" />
                            Reason: {rep.reason}
                          </span>
                          <span className="text-xs text-[#6E655E]">
                            Reported {formatRelativeTime(rep.created_at)}
                          </span>
                        </div>

                        {rep.details && (
                          <p className="mt-2 text-xs text-[#4A433D]">
                            Details: {rep.details}
                          </p>
                        )}

                        {target && (
                          <div
                            className={`mt-3 rounded-[4px] border p-3.5 ${palette.bg} ${palette.border} ${palette.ink}`}
                          >
                            <p className="font-hand whitespace-pre-wrap text-lg">
                              {target.content}
                            </p>
                            <p className="mt-2 text-xs font-medium">
                              —{' '}
                              {target.is_anonymous || !target.author_name
                                ? 'Anonymous'
                                : target.author_name}
                            </p>
                          </div>
                        )}

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={actionId === rep.note_id}
                            onClick={() => void handleModerate('hide', rep.note_id)}
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
                          >
                            <EyeOff className="h-3.5 w-3.5" />
                            Hide note
                          </button>
                          <button
                            type="button"
                            disabled={actionId === rep.note_id}
                            onClick={() =>
                              void handleModerate('dismiss_reports', rep.note_id)
                            }
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-[#2C2825]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#2C2825] hover:bg-[#FAF6EE] disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Dismiss report
                          </button>
                          <button
                            type="button"
                            disabled={actionId === rep.note_id}
                            onClick={() => void handleModerate('delete', rep.note_id)}
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : filteredNotes.length === 0 ? (
              <p className="py-16 text-center text-sm text-[#6E655E]">
                {searchQuery ? 'No matching notes.' : `No ${tab} notes right now.`}
              </p>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredNotes.map((note) => {
                  const palette = NOTE_COLORS[note.color] ?? NOTE_COLORS.yellow;
                  return (
                    <div
                      key={note.id}
                      className={`flex h-[240px] flex-col justify-between rounded-[4px] border p-4 shadow-xs ${palette.bg} ${palette.border} ${palette.ink}`}
                    >
                      <div className="min-h-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-1.5">
                          {tab === 'all' && (
                            <span
                              className={`inline-block rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                note.status === 'approved'
                                  ? 'bg-emerald-900/10 text-emerald-900'
                                  : note.status === 'hidden'
                                    ? 'bg-amber-900/15 text-amber-900'
                                    : 'bg-black/10 text-[#2C2825]'
                              }`}
                            >
                              {note.status}
                            </span>
                          )}
                          {note.is_pinned && (
                            <span className="inline-flex items-center gap-1 rounded-sm bg-[#2C2825]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#2C2825]">
                              <Pin className="h-2.5 w-2.5" />
                              Pinned
                            </span>
                          )}
                          {note.is_faculty && (
                            <span className="inline-flex items-center gap-1 rounded-sm bg-[#2C2825]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#2C2825]">
                              <GraduationCap className="h-2.5 w-2.5" />
                              Faculty
                            </span>
                          )}
                          {getNoteTagLabel(note.tag) && (
                            <span className="inline-block rounded-sm bg-black/6 px-2 py-0.5 text-[10px] font-medium text-[#4A433D]">
                              #{getNoteTagLabel(note.tag)?.toLowerCase()}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setViewingNote(note)}
                          className="block w-full cursor-pointer text-left focus:outline-none"
                        >
                          {note.is_faculty && note.image_url ? (
                            <div className="flex items-center gap-2.5">
                              <img
                                src={note.image_url}
                                alt={`Faculty note by ${note.author_name ?? 'Faculty'}`}
                                className="h-16 w-16 shrink-0 rounded-[2px] border border-black/10 object-cover"
                              />
                              <p className="line-clamp-3 font-hand whitespace-pre-wrap break-words text-base leading-snug">
                                {note.content || 'Handwritten note photo (click View)'}
                              </p>
                            </div>
                          ) : (
                            <p className="line-clamp-4 font-hand whitespace-pre-wrap break-words text-lg leading-snug">
                              {note.content}
                            </p>
                          )}
                        </button>
                      </div>

                      <div>
                        <div className="mt-2 flex items-baseline justify-between gap-2">
                          <p className="truncate text-xs font-semibold">
                            —{' '}
                            {note.is_anonymous || !note.author_name
                              ? 'Anonymous'
                              : note.author_name}
                          </p>
                          <p className={`shrink-0 text-[11px] ${palette.muted}`}>
                            {formatRelativeTime(note.created_at)}
                          </p>
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-black/10 pt-2.5">
                          <button
                            type="button"
                            onClick={() => setViewingNote(note)}
                            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-sm border border-[#2C2825]/20 bg-white/80 px-2 py-1 text-xs font-semibold text-[#2C2825] hover:bg-white"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          {note.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={actionId === note.id}
                              onClick={() => void handleModerate('approve', note.id)}
                              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-sm bg-[#2C2825] px-2 py-1 text-xs font-semibold text-[#FAF6EE] hover:bg-[#3B3632] disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              {note.status === 'hidden' ? 'Unhide' : 'Approve'}
                            </button>
                          )}
                          {note.status === 'approved' && (
                            <button
                              type="button"
                              disabled={actionId === note.id}
                              onClick={() => void handleModerate('hide', note.id)}
                              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-sm bg-amber-700 px-2 py-1 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
                            >
                              <EyeOff className="h-3.5 w-3.5" />
                              Hide
                            </button>
                          )}
                          {note.status === 'approved' && (
                            <button
                              type="button"
                              disabled={actionId === note.id}
                              onClick={() =>
                                void handleModerate(
                                  note.is_pinned ? 'unpin' : 'pin',
                                  note.id,
                                )
                              }
                              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-sm border border-[#2C2825]/20 bg-white/80 px-2 py-1 text-xs font-semibold text-[#2C2825] hover:bg-white disabled:opacity-50"
                            >
                              {note.is_pinned ? (
                                <>
                                  <PinOff className="h-3.5 w-3.5" />
                                  Unpin
                                </>
                              ) : (
                                <>
                                  <Pin className="h-3.5 w-3.5" />
                                  Pin
                                </>
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={actionId === note.id}
                            onClick={() => void handleModerate('delete', note.id)}
                            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-sm bg-red-700 px-2 py-1 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Admin Full Note View Modal */}
      {viewingNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Inspect note"
        >
          <div
            className="fixed inset-0 bg-[#2C2825]/45"
            onClick={() => setViewingNote(null)}
          />
          {(() => {
            const palette = NOTE_COLORS[viewingNote.color] ?? NOTE_COLORS.yellow;
            return (
              <div
                className={`sticky-paper relative z-10 w-full max-w-lg rounded-[4px] border p-6 shadow-xl sm:p-7 ${palette.bg} ${palette.border} ${palette.ink}`}
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-block rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        viewingNote.status === 'approved'
                          ? 'bg-emerald-900/10 text-emerald-900'
                          : viewingNote.status === 'hidden'
                            ? 'bg-amber-900/15 text-amber-900'
                            : 'bg-black/10 text-[#2C2825]'
                      }`}
                    >
                      {viewingNote.status}
                    </span>
                    {viewingNote.is_pinned && (
                      <span className="inline-flex items-center gap-1 rounded-sm bg-[#2C2825]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#2C2825]">
                        <Pin className="h-2.5 w-2.5" />
                        Pinned
                      </span>
                    )}
                    {getNoteTagLabel(viewingNote.tag) && (
                      <span className="inline-block rounded-sm bg-black/6 px-2 py-0.5 text-[10px] font-medium text-[#4A433D]">
                        #{getNoteTagLabel(viewingNote.tag)?.toLowerCase()}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setViewingNote(null)}
                    aria-label="Close modal"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-black/60 hover:bg-black/6 hover:text-black"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-1">
                  {viewingNote.is_faculty && viewingNote.image_url && (
                    <img
                      src={viewingNote.image_url}
                      alt={`Faculty note by ${viewingNote.author_name ?? 'Faculty'}`}
                      className="max-h-[45vh] w-full rounded-[2px] border border-black/10 bg-white/70 object-contain"
                    />
                  )}
                  {viewingNote.content && (
                    <p className="font-hand whitespace-pre-wrap break-words text-[20px] leading-[1.5]">
                      {viewingNote.content}
                    </p>
                  )}
                </div>

                <div className="mt-5 border-t border-black/10 pt-3">
                  <p className="text-xs font-semibold">
                    —{' '}
                    {viewingNote.is_anonymous || !viewingNote.author_name
                      ? 'Anonymous'
                      : viewingNote.author_name}
                  </p>
                  <p className={`mt-0.5 text-[11px] ${palette.muted}`}>
                    {new Date(viewingNote.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-black/10 pt-3">
                  {viewingNote.status !== 'approved' && (
                    <button
                      type="button"
                      disabled={actionId === viewingNote.id}
                      onClick={() => void handleModerate('approve', viewingNote.id)}
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-sm bg-[#2C2825] px-3 py-1 text-xs font-semibold text-[#FAF6EE] hover:bg-[#3B3632] disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      {viewingNote.status === 'hidden' ? 'Unhide' : 'Approve'}
                    </button>
                  )}
                  {viewingNote.status === 'approved' && (
                    <button
                      type="button"
                      disabled={actionId === viewingNote.id}
                      onClick={() => void handleModerate('hide', viewingNote.id)}
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-sm bg-amber-700 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                      Hide
                    </button>
                  )}
                  {viewingNote.status === 'approved' && (
                    <button
                      type="button"
                      disabled={actionId === viewingNote.id}
                      onClick={() =>
                        void handleModerate(
                          viewingNote.is_pinned ? 'unpin' : 'pin',
                          viewingNote.id,
                        )
                      }
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-sm border border-[#2C2825]/20 bg-white/80 px-3 py-1 text-xs font-semibold text-[#2C2825] hover:bg-white disabled:opacity-50"
                    >
                      {viewingNote.is_pinned ? (
                        <>
                          <PinOff className="h-3.5 w-3.5" />
                          Unpin
                        </>
                      ) : (
                        <>
                          <Pin className="h-3.5 w-3.5" />
                          Pin
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={actionId === viewingNote.id}
                    onClick={() => void handleModerate('delete', viewingNote.id)}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-sm bg-red-700 px-3 py-1 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
      {session && (
        <CreateFacultyNoteModal
          key={isFacultyModalOpen ? 'faculty-open' : 'faculty-closed'}
          isOpen={isFacultyModalOpen}
          accessToken={session.access_token}
          onClose={() => setIsFacultyModalOpen(false)}
          onCreated={() => {
            void fetchQueue();
          }}
        />
      )}
    </div>
  );
}
