import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { ProjectInteractiveDemo } from './ProjectDemos';
import { GitHubIcon } from './SocialIcons';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 dark:bg-black/85 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} interactive preview`}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--t-line-soft)] px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <p className="text-xs text-[var(--t-ink-muted)]">
              <span className="font-mono tabular-nums text-[var(--t-accent)]">{project.number}.</span>{' '}
              {project.kind}
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">{project.year}</span>
              <span aria-hidden="true"> · </span>
              <span>{project.status}</span>
            </p>
            <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-[var(--t-ink-strong)]">
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project preview"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[var(--t-line)] text-[var(--t-ink-soft)] transition-colors hover:border-[var(--t-accent)] hover:text-[var(--t-ink-strong)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-5 sm:px-6 sm:py-6 space-y-6">
          <div>
            <p className="text-sm leading-relaxed text-[var(--t-ink-soft)]">{project.description}</p>
            <ul className="mt-4 space-y-1.5 text-xs text-[var(--t-ink-soft)]">
              {project.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--t-accent)]"
                    aria-hidden="true"
                  />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-[var(--t-ink-muted)]">
              Stack: <span className="text-[var(--t-ink)]">{project.tags.join(' · ')}</span>
            </p>
          </div>

          <div className="border-t border-[var(--t-line-soft)] pt-5">
            <h3 className="mb-3 font-mono text-[11px] uppercase tracking-widest text-[var(--t-accent)]">
              Interactive Preview
            </h3>
            <ProjectInteractiveDemo project={project} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--t-line-soft)] pt-4 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[var(--t-accent)] hover:text-[var(--t-accent-soft)]"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  View GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-sm border border-[var(--t-line)] px-3.5 py-1.5 text-xs text-[var(--t-ink)] hover:border-[var(--t-accent)] hover:text-[var(--t-accent)] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
