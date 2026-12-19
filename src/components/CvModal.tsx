import { useEffect } from 'react';
import { Download, ExternalLink, PlayCircle, X } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

export function CvModal({ open, onClose }: CvModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const { profile } = PORTFOLIO_DATA;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 dark:bg-black/85 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Prottoy Sarker CV PDF"
      onClick={onClose}
    >
      <div
        className="relative flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--t-line-soft)] px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <h2 className="font-editorial text-xl font-medium text-[var(--t-ink-strong)] truncate">
              {profile.fullName} — Curriculum Vitae
            </h2>
            <p className="text-xs text-[var(--t-ink-muted)]">Original uploaded PDF · 2 pages</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={profile.videoResumeUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-sm border border-[var(--t-line)] px-3 py-2 text-xs font-medium text-[var(--t-ink)] hover:border-[var(--t-accent)] hover:text-[var(--t-accent)] whitespace-nowrap"
            >
              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Video Resume
            </a>
            <a
              href={profile.cvPdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--t-line)] px-3 py-2 text-xs font-medium text-[var(--t-ink)] hover:border-[var(--t-accent)] hover:text-[var(--t-accent)] whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Open PDF
            </a>
            <a
              href={profile.cvPdfUrl}
              download="Prottoy-Sarker-CV.pdf"
              className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--t-btn-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--t-btn-ink)] hover:bg-[var(--t-btn-hover)] whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--t-line)] text-[var(--t-ink-soft)] hover:border-[var(--t-accent)] hover:text-[var(--t-ink-strong)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Embedded PDF preview with friendly mobile fallback note */}
        <div className="flex-1 bg-[var(--t-elevated)] relative">
          <iframe
            src={profile.cvPdfUrl}
            title="Prottoy Sarker CV PDF Preview"
            className="h-full w-full border-0"
          />
          <div className="sm:hidden border-t border-[var(--t-line-soft)] bg-[var(--t-surface)] px-4 py-3 text-center text-xs text-[var(--t-ink-soft)]">
            On mobile browsers, tap <span className="text-[var(--t-ink-strong)] font-medium">Open PDF</span> or{' '}
            <span className="text-[var(--t-ink-strong)] font-medium">Download</span> above for the clearest view.
          </div>
        </div>
      </div>
    </div>
  );
}
