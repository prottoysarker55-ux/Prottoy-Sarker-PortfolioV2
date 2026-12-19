import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  Check,
  CheckCheck,
  Copy,
  Inbox,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { ADMIN_EMAIL } from '../utils/validation';

interface InboxMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read';
  createdAt: Timestamp | null;
}

interface InboxModalProps {
  open: boolean;
  onClose: () => void;
}

function formatMessageTime(ts: Timestamp | null): string {
  if (!ts) return 'Just now';
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(ts.toDate());
  } catch {
    return '';
  }
}

export function InboxModal({ open, onClose }: InboxModalProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);

  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [errorMsg, setErrorMsg] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    let active = true;
    async function verifyAdmin() {
      if (!authReady || !user) {
        if (active) {
          setIsAdmin(false);
          setCheckingRole(false);
          setMessages([]);
        }
        return;
      }

      if (user.emailVerified && user.email === ADMIN_EMAIL) {
        if (active) {
          setIsAdmin(true);
          setCheckingRole(false);
        }
        return;
      }

      setCheckingRole(true);
      try {
        const snap = await getDoc(doc(db, 'admins', user.uid));
        if (active) {
          setIsAdmin(snap.exists() && user.emailVerified);
        }
      } catch {
        if (active) {
          setIsAdmin(false);
        }
      } finally {
        if (active) setCheckingRole(false);
      }
    }

    void verifyAdmin();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const fetchMessages = useCallback(async () => {
    if (!authReady || !user || !isAdmin) return;
    setLoadingMessages(true);
    setErrorMsg('');
    const path = 'messages';
    try {
      const q = query(
        collection(db, path),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snapshot = await getDocs(q);
      const items: InboxMessage[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          name: typeof data.name === 'string' ? data.name : 'Unknown',
          email: typeof data.email === 'string' ? data.email : '',
          subject: typeof data.subject === 'string' ? data.subject : '',
          message: typeof data.message === 'string' ? data.message : '',
          status: data.status === 'read' ? 'read' : 'unread',
          createdAt: (data.createdAt as Timestamp | null) ?? null,
        };
      });
      setMessages(items);
    } catch (error) {
      const raw = error instanceof Error ? error.message : String(error);
      setErrorMsg(
        raw.toLowerCase().includes('quota')
          ? 'Daily database quota exceeded. Please try again after midnight Pacific.'
          : 'Could not load messages right now.'
      );
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged by handleFirestoreError; surfaced in UI state above
      }
    } finally {
      setLoadingMessages(false);
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (open && authReady && user && isAdmin) {
      void fetchMessages();
    }
  }, [open, authReady, user, isAdmin, fetchMessages]);

  const handleSignIn = async () => {
    setErrorMsg('');
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setErrorMsg('Google sign-in failed. Please allow popups and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setErrorMsg('');
    setConfirmDeleteId(null);
    await signOut(auth);
  };

  const handleToggleStatus = async (item: InboxMessage) => {
    const nextStatus: 'read' | 'unread' = item.status === 'unread' ? 'read' : 'unread';
    const path = `messages/${item.id}`;
    setActionId(item.id);
    setErrorMsg('');
    try {
      await updateDoc(doc(db, 'messages', item.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, status: nextStatus } : m))
      );
    } catch (error) {
      setErrorMsg('Could not update message status.');
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch {
        // Logged by handleFirestoreError
      }
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string) => {
    const path = `messages/${id}`;
    setActionId(id);
    setErrorMsg('');
    try {
      await deleteDoc(doc(db, 'messages', id));
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setConfirmDeleteId(null);
    } catch (error) {
      setErrorMsg('Could not delete message.');
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch {
        // Logged by handleFirestoreError
      }
    } finally {
      setActionId(null);
    }
  };

  const handleCopyEmail = async (id: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  if (!open) return null;

  const unreadCount = messages.filter((m) => m.status === 'unread').length;
  const visibleMessages = messages.filter((m) =>
    filter === 'all' ? true : m.status === filter
  );

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inbox-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--t-line-soft)] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Inbox className="h-5 w-5 text-[var(--t-accent)] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="inbox-modal-title"
                className="font-editorial text-2xl font-medium leading-none text-[var(--t-ink-strong)]"
              >
                Direct Message Inbox
              </h2>
              <p className="mt-1 font-mono text-[11px] text-[var(--t-ink-muted)] truncate">
                Private · {ADMIN_EMAIL}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && isAdmin && (
              <button
                type="button"
                onClick={() => void fetchMessages()}
                disabled={loadingMessages}
                className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--t-line)] text-[var(--t-ink-soft)] hover:border-[var(--t-accent)] hover:text-[var(--t-accent)] disabled:opacity-50 cursor-pointer"
                title="Refresh messages"
                aria-label="Refresh messages"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loadingMessages ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            )}
            {user && (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-[var(--t-line)] px-3 text-xs text-[var(--t-ink-soft)] hover:border-[var(--t-accent)] hover:text-[var(--t-ink-strong)] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--t-line)] text-[var(--t-ink-soft)] hover:border-[var(--t-accent)] hover:text-[var(--t-ink-strong)] cursor-pointer"
              aria-label="Close inbox"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {!authReady || checkingRole ? (
            <div className="flex flex-col items-center justify-center py-14 text-[var(--t-ink-muted)] gap-3">
              <Loader2 className="h-5 w-5 animate-spin text-[var(--t-accent)]" />
              <span className="text-xs">Checking account access...</span>
            </div>
          ) : !user ? (
            <div className="mx-auto max-w-sm py-12 text-center space-y-4">
              <p className="font-editorial text-2xl text-[var(--t-ink-strong)]">
                Owner sign-in required
              </p>
              <p className="text-sm leading-relaxed text-[var(--t-ink-soft)]">
                Visitor messages are kept strictly private. Sign in with{' '}
                <span className="font-mono text-xs text-[var(--t-ink-strong)]">{ADMIN_EMAIL}</span>{' '}
                to read and reply to direct messages.
              </p>
              {errorMsg && (
                <p className="text-xs text-rose-600 dark:text-[#e0988d]">{errorMsg}</p>
              )}
              <button
                type="button"
                onClick={() => void handleSignIn()}
                disabled={signingIn}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-[var(--t-btn-bg)] px-5 py-2.5 text-sm font-medium text-[var(--t-btn-ink)] transition-colors hover:bg-[var(--t-btn-hover)] hover:text-[#f7f4ee] dark:hover:text-[#0a0908] disabled:opacity-60 cursor-pointer"
              >
                {signingIn && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Sign in with Google
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="mx-auto max-w-md py-12 text-center space-y-4">
              <ShieldAlert className="mx-auto h-8 w-8 text-[var(--t-accent)]" aria-hidden="true" />
              <p className="font-editorial text-2xl text-[var(--t-ink-strong)]">
                Restricted inbox
              </p>
              <p className="text-sm leading-relaxed text-[var(--t-ink-soft)]">
                You are signed in as{' '}
                <span className="font-mono text-xs text-[var(--t-ink-strong)]">{user.email}</span>.
                Only the verified portfolio owner can access submitted messages.
              </p>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[var(--t-line)] px-4 py-2 text-xs font-medium text-[var(--t-ink)] hover:border-[var(--t-accent)] cursor-pointer"
              >
                Switch Google account
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Filter bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--t-line-soft)] pb-3">
                <div className="flex items-center gap-2">
                  {(['all', 'unread', 'read'] as const).map((tab) => {
                    const active = filter === tab;
                    const count =
                      tab === 'all'
                        ? messages.length
                        : tab === 'unread'
                          ? unreadCount
                          : messages.length - unreadCount;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setFilter(tab)}
                        className={`rounded-sm px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--t-btn-bg)] text-[var(--t-btn-ink)]'
                            : 'border border-[var(--t-line)] text-[var(--t-ink-soft)] hover:border-[var(--t-accent)]'
                        }`}
                      >
                        {tab}{' '}
                        <span className="ml-1 font-mono tabular-nums opacity-75">{count}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[11px] text-[var(--t-ink-muted)]">
                  Latest 50 messages
                </span>
              </div>

              {errorMsg && (
                <p className="rounded-sm border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-[#e0988d]">
                  {errorMsg}
                </p>
              )}

              {loadingMessages ? (
                <div className="flex flex-col items-center justify-center py-12 text-[var(--t-ink-muted)] gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-[var(--t-accent)]" />
                  <span className="text-xs">Loading messages...</span>
                </div>
              ) : visibleMessages.length === 0 ? (
                <div className="rounded-lg border border-[var(--t-line-soft)] bg-[var(--t-canvas)] px-5 py-12 text-center">
                  <p className="font-editorial text-xl text-[var(--t-ink-strong)]">
                    No {filter === 'all' ? '' : `${filter} `}messages yet
                  </p>
                  <p className="mt-1 text-xs text-[var(--t-ink-muted)]">
                    Direct messages sent from your Contact page will appear here immediately.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {visibleMessages.map((item) => {
                    const isUnread = item.status === 'unread';
                    const isBusy = actionId === item.id;
                    return (
                      <article
                        key={item.id}
                        className={`rounded-lg border p-4 sm:p-5 transition-colors ${
                          isUnread
                            ? 'border-[var(--t-accent)]/60 bg-[var(--t-accent-tint)]'
                            : 'border-[var(--t-line)] bg-[var(--t-canvas)]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-editorial text-xl font-medium text-[var(--t-ink-strong)]">
                                {item.name}
                              </h3>
                              {isUnread && (
                                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--t-accent)]">
                                  Unread
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 font-mono text-xs text-[var(--t-ink-soft)] break-all">
                              {item.email}
                            </p>
                          </div>
                          <span className="font-mono text-[11px] text-[var(--t-ink-muted)] shrink-0">
                            {formatMessageTime(item.createdAt)}
                          </span>
                        </div>

                        {item.subject && (
                          <p className="mt-3 text-xs font-medium uppercase tracking-wider text-[var(--t-accent)]">
                            {item.subject}
                          </p>
                        )}

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[var(--t-ink)]">
                          {item.message}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--t-line-soft)] pt-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={`mailto:${item.email}?subject=${encodeURIComponent(
                                item.subject ? `Re: ${item.subject}` : 'Reply from Prottoy Sarker'
                              )}`}
                              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-sm bg-[var(--t-btn-bg)] px-3 py-1 text-xs font-medium text-[var(--t-btn-ink)] hover:bg-[var(--t-btn-hover)] hover:text-[#f7f4ee] dark:hover:text-[#0a0908]"
                            >
                              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                              Reply
                            </a>
                            <button
                              type="button"
                              onClick={() => void handleCopyEmail(item.id, item.email)}
                              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-sm border border-[var(--t-line)] px-2.5 py-1 text-xs text-[var(--t-ink-soft)] hover:border-[var(--t-accent)] hover:text-[var(--t-ink-strong)] cursor-pointer"
                            >
                              {copiedId === item.id ? (
                                <>
                                  <Check className="h-3 w-3 text-[var(--t-accent)]" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  Copy email
                                </>
                              )}
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleToggleStatus(item)}
                              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-sm border border-[var(--t-line)] px-2.5 py-1 text-xs text-[var(--t-ink-soft)] hover:border-[var(--t-accent)] hover:text-[var(--t-ink-strong)] disabled:opacity-50 cursor-pointer"
                            >
                              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              {isUnread ? 'Mark read' : 'Mark unread'}
                            </button>

                            {confirmDeleteId === item.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleDelete(item.id)}
                                  className="inline-flex min-h-[32px] items-center rounded-sm bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="inline-flex min-h-[32px] items-center rounded-sm border border-[var(--t-line)] px-2 py-1 text-xs text-[var(--t-ink-muted)] hover:text-[var(--t-ink-strong)] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="inline-flex min-h-[32px] items-center justify-center rounded-sm border border-[var(--t-line)] px-2 py-1 text-xs text-[var(--t-ink-muted)] hover:border-rose-500/60 hover:text-rose-500 disabled:opacity-50 cursor-pointer"
                                aria-label="Delete message"
                                title="Delete message"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
