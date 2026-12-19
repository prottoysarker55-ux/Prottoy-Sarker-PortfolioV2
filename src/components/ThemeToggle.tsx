import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
  variant?: 'floating' | 'inline';
}

export function ThemeToggle({ isDark, onToggle, variant = 'floating' }: ThemeToggleProps) {
  if (variant === 'inline') {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={!isDark}
        className="inline-flex items-center gap-1.5 hover:text-[var(--t-accent)] transition-colors cursor-pointer whitespace-nowrap"
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {isDark ? (
          <>
            <Sun className="h-3.5 w-3.5 text-[var(--t-accent)]" aria-hidden="true" />
            <span>Light Mode</span>
          </>
        ) : (
          <>
            <Moon className="h-3.5 w-3.5 text-[var(--t-accent)]" aria-hidden="true" />
            <span>Dark Mode</span>
          </>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Turn on Light Mode' : 'Turn off Light Mode (Dark Mode)'}
      aria-pressed={!isDark}
      title={isDark ? 'Light Mode' : 'Dark Mode'}
      className="fixed bottom-4 left-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--t-line)] bg-[var(--t-surface)]/95 text-[var(--t-ink)] shadow-lg backdrop-blur-md transition-all duration-200 hover:border-[var(--t-accent)] hover:text-[var(--t-accent)] active:scale-95 cursor-pointer"
    >
      {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}
