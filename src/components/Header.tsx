import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

export type PageRoute =
  | 'home'
  | 'about'
  | 'skills'
  | 'projects'
  | 'education'
  | 'beyond'
  | 'contact';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
}

const NAV_LINKS: Array<{ page: PageRoute; label: string }> = [
  { page: 'home', label: 'Home' },
  { page: 'about', label: 'About' },
  { page: 'skills', label: 'Skills' },
  { page: 'projects', label: 'Projects' },
  { page: 'education', label: 'Education' },
  { page: 'beyond', label: 'Beyond' },
];

export function Header({ currentPage, onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleSelect = (page: PageRoute) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--t-line-soft)] bg-[var(--t-header-bg)] backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single text wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('home');
          }}
          className="font-editorial text-2xl font-semibold tracking-tight text-[var(--t-ink)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--t-accent)] rounded-sm"
          aria-label="Prottoy Sarker home"
        >
          {PORTFOLIO_DATA.profile.monogram}
          <span className="text-[var(--t-accent)]">.</span>
        </a>

        {/* Zone 2: Clean single-line multi-page links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => {
            const isActive = currentPage === link.page;
            return (
              <a
                key={link.page}
                href={`#${link.page}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelect(link.page);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--t-accent)] rounded-sm ${
                  isActive
                    ? 'text-[var(--t-ink-strong)]'
                    : 'text-[var(--t-ink-muted)] hover:text-[var(--t-ink-strong)]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-[var(--t-accent)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile drawer trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('contact');
            }}
            className={`hidden md:inline-flex items-center justify-center rounded-sm px-4 py-2 text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--t-accent)] ${
              currentPage === 'contact'
                ? 'bg-[var(--t-accent)] text-[#0b0a09] dark:text-[#0b0a09]'
                : 'bg-[var(--t-btn-bg)] text-[var(--t-btn-ink)] hover:bg-[var(--t-btn-hover)] hover:text-[#f7f4ee] dark:hover:text-[#0b0a09]'
            }`}
          >
            Contact
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-sm border border-[var(--t-line)] text-[var(--t-ink)] transition-colors hover:border-[var(--t-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--t-accent)]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[var(--t-line-soft)] bg-[var(--t-surface)] px-5 py-4"
        >
          <div className="flex flex-col">
            {NAV_LINKS.map((link) => {
              const isActive = currentPage === link.page;
              return (
                <a
                  key={link.page}
                  href={`#${link.page}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(link.page);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[46px] items-center justify-between border-b border-[var(--t-line-soft)] text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'text-[var(--t-accent)]'
                      : 'text-[var(--t-ink)] hover:text-[var(--t-accent)]'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="text-xs font-mono text-[var(--t-accent)]">Current</span>
                  )}
                </a>
              );
            })}
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleSelect('contact');
              }}
              className="mt-4 inline-flex min-h-[46px] items-center justify-center rounded-sm bg-[var(--t-btn-bg)] px-4 py-2.5 text-sm font-medium text-[var(--t-btn-ink)] transition-colors hover:bg-[var(--t-btn-hover)]"
            >
              Contact
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
