import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileText,
  Inbox,
  Loader2,
  Mail,
  MapPin,
  Phone,
  PlayCircle,
  Search,
  Send,
  Smile,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  CONTACT_MESSAGE_CONSTRAINTS,
  validateContactForm,
} from './utils/validation';
import {
  isSoundEnabled,
  playClickSound,
  setSoundEnabled,
} from './utils/sound';
import {
  PORTFOLIO_DATA,
  type ProjectCategory,
  type ProjectItem,
} from './data/portfolio';
import { Header, type PageRoute } from './components/Header';
import { ResilientImage } from './components/ResilientImage';
import { ProjectModal } from './components/ProjectModal';
import { CvModal } from './components/CvModal';
import { InboxModal } from './components/InboxModal';
import { ProjectCover } from './components/ProjectCover';
import { CatMascot } from './components/CatMascot';
import { ThemeToggle } from './components/ThemeToggle';
import {
  FacebookIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
} from './components/SocialIcons';
import {
  ConstellationCanvas,
  Reveal,
  ScrollProgress,
  SpotlightCard,
} from './components/Motion';

const VALID_PAGES: PageRoute[] = [
  'home',
  'about',
  'skills',
  'projects',
  'education',
  'beyond',
  'contact',
];

const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'C / C++',
  'AI & ML',
  'Java',
  'Web & Product',
];

function getInitialPage(): PageRoute {
  const raw = window.location.hash.replace('#', '').trim().toLowerCase();
  return (VALID_PAGES.includes(raw as PageRoute) ? raw : 'home') as PageRoute;
}

export default function App() {
  const [page, setPage] = useState<PageRoute>(getInitialPage);
  const [transitionKey, setTransitionKey] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [cvOpen, setCvOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'email' | 'phone' | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ps_theme') !== 'light';
    } catch {
      return true;
    }
  });
  const [showMascot, setShowMascot] = useState<boolean>(true);
  const [inboxOpen, setInboxOpen] = useState(false);

  // Contact form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSent, setFormSent] = useState(false);

  const {
    profile,
    metrics,
    aboutWorkImages,
    beyondGallery,
    coreStrengths,
    languages,
    about,
    skills,
    exploringAreas,
    projects,
    experience,
    education,
    certifications,
    devotionalInspirations,
    nostalgiaGallery,
    quotes,
  } = PORTFOLIO_DATA;

  useEffect(() => {
    const onGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('button, a, [role="tab"]') as HTMLElement | null;
      if (!interactive) return;
      if (interactive.hasAttribute('disabled') || interactive.dataset.soundIgnore === 'true') {
        return;
      }
      const isNavLink =
        interactive.tagName === 'A' &&
        (interactive.closest('header') !== null || interactive.getAttribute('href')?.startsWith('#'));
      playClickSound(isNavLink ? 'nav' : 'tap');
    };
    document.addEventListener('click', onGlobalClick, true);
    return () => document.removeEventListener('click', onGlobalClick, true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#050505' : '#f7f4ee');
    }
    try {
      localStorage.setItem('ps_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) {
      playClickSound('nav');
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialPage();
      setPage(next);
      setTransitionKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const titles: Record<PageRoute, string> = {
      home: `${profile.fullName} — Portfolio`,
      about: `About | ${profile.fullName}`,
      skills: `Skills | ${profile.fullName}`,
      projects: `Projects | ${profile.fullName}`,
      education: `Education & CV | ${profile.fullName}`,
      beyond: `Beyond Code | ${profile.fullName}`,
      contact: `Contact | ${profile.fullName}`,
    };
    document.title = titles[page];
  }, [page, profile.fullName]);

  const navigate = (nextPage: PageRoute) => {
    if (nextPage === page) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setPage(nextPage);
    setTransitionKey((k) => k + 1);
    if (window.location.hash !== `#${nextPage}`) {
      window.location.hash = nextPage;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.kind.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, selectedCategory, searchQuery]);

  const handleCopy = async (text: string, key: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formSubmitting) return;

    const result = validateContactForm({
      name: formName,
      email: formEmail,
      subject: formSubject,
      message: formMessage,
    });

    if (!result.ok) {
      setFormError(result.error);
      setFormSent(false);
      return;
    }

    setFormError('');
    setFormSent(false);
    setFormSubmitting(true);

    const newMsgRef = doc(collection(db, 'messages'));
    const path = `messages/${newMsgRef.id}`;

    try {
      await setDoc(newMsgRef, {
        name: result.data.name,
        email: result.data.email,
        subject: result.data.subject,
        message: result.data.message,
        status: 'unread',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setFormName('');
      setFormEmail('');
      setFormSubject('');
      setFormMessage('');
      setFormSent(true);
    } catch (error) {
      const raw = error instanceof Error ? error.message : String(error);
      setFormError(
        raw.toLowerCase().includes('quota')
          ? 'Daily message limit reached. Please email me directly using the address on the left.'
          : 'Could not send your message right now. Please try again or email me directly.'
      );
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Logged with full context by handleFirestoreError
      }
    } finally {
      setFormSubmitting(false);
    }
  };

  const currentYear = new Date().getFullYear();

  const renderQuoteStrip = (quoteIndex: number) => {
    const q = quotes[quoteIndex];
    return (
      <section className="mx-auto max-w-6xl px-5 sm:px-8 pb-16 pt-4">
        <Reveal>
          <div className="flex flex-col gap-3 border-t border-[var(--t-line-soft)] pt-8 sm:flex-row sm:items-baseline sm:justify-between">
            <p className="font-editorial italic text-xl sm:text-2xl text-[var(--t-ink)]">
              “{q.text}”
            </p>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--t-ink-muted)] shrink-0">
              {q.label}
            </span>
          </div>
        </Reveal>
      </section>
    );
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--t-canvas)] text-[var(--t-ink)] transition-colors duration-300">
      {/* Zion-inspired ambient systems network canvas & top scroll progress */}
      <ConstellationCanvas />
      <ScrollProgress />

      {/* Subtle horizontal editorial curtain wipe on route change */}
      {transitionKey > 0 && (
        <div
          key={`curtain-${transitionKey}`}
          aria-hidden="true"
          className="animate-route-curtain pointer-events-none fixed inset-x-0 top-16 z-[45] h-[2px] bg-[var(--t-accent)]"
        />
      )}

      <Header currentPage={page} onNavigate={navigate} />

      <main key={page} className="relative z-10 flex-1 animate-page-enter">
        {/* ==================== HOME PAGE ==================== */}
        {page === 'home' && (
          <>
            <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
              <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Column */}
                <div className="flex flex-col justify-center lg:col-span-7">
                  <p
                    className="animate-headline-rise font-mono text-[12px] tracking-[0.16em] text-[var(--t-accent)]"
                    style={{ animationDelay: '40ms' }}
                  >
                    {profile.greeting}
                  </p>

                  <h1
                    className="animate-headline-rise mt-3 font-editorial text-[clamp(3.3rem,7.2vw,6.2rem)] font-medium leading-[0.94] tracking-[-0.025em] text-[var(--t-ink-strong)] text-balance"
                    style={{ animationDelay: '120ms' }}
                  >
                    {profile.firstName}{' '}
                    <span className="italic font-normal text-[var(--t-accent)]">
                      {profile.lastName}.
                    </span>
                  </h1>

                  <p
                    className="animate-headline-rise mt-5 text-[15px] sm:text-[17px] font-medium text-[var(--t-ink)]"
                    style={{ animationDelay: '200ms' }}
                  >
                    {profile.role}{' '}
                    <span className="text-[var(--t-accent)] mx-1" aria-hidden="true">
                      ·
                    </span>{' '}
                    <span className="font-normal text-[var(--t-ink-soft)]">{profile.roleSecondary}</span>
                  </p>

                  <p
                    className="animate-headline-rise mt-5 max-w-[58ch] text-[15px] leading-[1.8] text-[var(--t-ink-soft)]"
                    style={{ animationDelay: '270ms' }}
                  >
                    {profile.heroDescription}
                  </p>

                  <p
                    className="animate-headline-rise mt-6 text-xs leading-relaxed text-[var(--t-ink-muted)]"
                    style={{ animationDelay: '330ms' }}
                  >
                    {profile.coreFocus.join(' · ')}
                  </p>

                  <div
                    className="animate-headline-rise mt-8 flex flex-wrap items-center gap-3.5"
                    style={{ animationDelay: '390ms' }}
                  >
                    <button
                      type="button"
                      onClick={() => navigate('projects')}
                      className="group inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[var(--t-btn-bg)] px-5 py-2.5 text-sm font-medium text-[var(--t-btn-ink)] transition-all duration-200 hover:bg-[var(--t-btn-hover)] hover:text-[#f7f4ee] dark:hover:text-[#0a0908] hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Explore my work
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCvOpen(true)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[var(--t-line)] px-5 py-2.5 text-sm font-medium text-[var(--t-ink)] transition-all duration-200 hover:border-[var(--t-accent)] hover:text-[var(--t-accent)] hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      View CV
                    </button>
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover-line-sweep inline-flex min-h-[44px] items-center gap-1.5 px-1 text-sm text-[var(--t-ink-soft)] transition-colors hover:text-[var(--t-accent)] whitespace-nowrap shrink-0"
                    >
                      <GitHubIcon className="h-4 w-4" />
                      GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <div
                    className="animate-headline-rise mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--t-ink-muted)]"
                    style={{ animationDelay: '450ms' }}
                  >
                    <span>Based in {profile.locationShort}</span>
                    <span aria-hidden="true">·</span>
                    <a
                      href={profile.videoResumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[var(--t-accent)] transition-colors"
                    >
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Watch Video Resume
                    </a>
                  </div>
                </div>

                {/* Right Column — Cream Suit Portrait (framed studio print in Light Mode, seamless black blend in Dark Mode) */}
                <div
                  className="animate-headline-rise lg:col-span-5"
                  style={{ animationDelay: '180ms' }}
                >
                  <div className="group relative flex h-full min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] w-full items-end justify-center overflow-hidden rounded-lg bg-[#0a0a09] dark:bg-[#000000] border border-[var(--t-line)] dark:border-transparent shadow-md dark:shadow-none">
                    <ResilientImage
                      src={profile.portraitImage}
                      alt="Prottoy Sarker in a cream suit"
                      loading="eager"
                      fallbackTitle={profile.fullName}
                      className="h-full max-h-[540px] w-full object-contain object-bottom transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 hidden dark:block"
                      style={{
                        background:
                          'radial-gradient(ellipse 75% 88% at 50% 48%, transparent 56%, #050505 100%)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-4 pb-3 text-xs text-[#f6f2ea]">
                      <span className="font-editorial italic text-base">Prottoy Sarker</span>
                      <span className="font-mono text-[11px] text-[#c8c1b6]">Dhaka, BD</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-column Snapshot Strip */}
              <Reveal delay={120}>
                <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[var(--t-line-soft)] py-6 md:grid-cols-4">
                  {metrics.map((m) => (
                    <div key={m.label}>
                      <p className="font-editorial text-3xl sm:text-4xl font-medium tabular-nums text-[var(--t-ink-strong)]">
                        {m.value}
                      </p>
                      <p className="mt-1 text-xs text-[var(--t-ink-muted)]">{m.label}</p>
                    </div>
                  ))}
                </div>
              </Reveal>
            </section>

            {/* Subtle Marquee */}
            <div
              aria-hidden="true"
              className="overflow-hidden border-b border-[var(--t-line-soft)] bg-[var(--t-canvas-alt)]/90 py-3.5"
            >
              <div className="animate-marquee flex w-max items-center gap-8 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--t-ink-muted)]">
                {[
                  ...profile.marqueeKeywords,
                  ...profile.marqueeKeywords,
                  ...profile.marqueeKeywords,
                ].map((word, idx) => (
                  <span key={`${word}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
                    <span>{word}</span>
                    <span className="text-[var(--t-accent)]/70">·</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Brief About Teaser */}
            <section className="mx-auto max-w-6xl px-5 sm:px-8 py-16 lg:py-24">
              <Reveal>
                <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                  <div className="lg:col-span-5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                      01. About
                    </p>
                    <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-medium leading-[1.04] text-[var(--t-ink-strong)]">
                      Curious by nature.{' '}
                      <span className="italic font-normal text-[var(--t-accent)]">Driven by purpose.</span>
                    </h2>
                  </div>
                  <div className="lg:col-span-7 space-y-5">
                    <p className="text-base sm:text-lg leading-[1.75] text-[var(--t-ink-soft)]">
                      {about.lead}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('about')}
                      className="hover-line-sweep inline-flex items-center gap-2 pb-1 text-sm font-medium text-[var(--t-accent)] cursor-pointer"
                    >
                      Read my full story <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </Reveal>
            </section>

            {/* Selected 3 Featured Projects */}
            <section className="border-t border-[var(--t-line-soft)] bg-[var(--t-canvas-alt)]/85 py-16 lg:py-24">
              <div className="mx-auto max-w-6xl px-5 sm:px-8">
                <Reveal>
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                        02. Selected Work
                      </p>
                      <h2 className="mt-3 font-editorial text-4xl sm:text-5xl font-medium leading-[1.04] text-[var(--t-ink-strong)]">
                        Ideas into{' '}
                        <span className="italic font-normal text-[var(--t-accent)]">projects.</span>
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('projects')}
                      className="hover-line-sweep inline-flex items-center gap-1.5 text-sm font-medium text-[var(--t-accent)] hover:text-[var(--t-accent-soft)] cursor-pointer"
                    >
                      All {projects.length} projects <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </Reveal>

                <div className="mt-10 grid gap-5 md:grid-cols-3">
                  {projects.slice(0, 3).map((project, idx) => (
                    <Reveal key={project.id} delay={idx * 90} className="h-full">
                      <SpotlightCard className="group h-full rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)] p-5 transition-colors duration-200 hover:border-[var(--t-accent)]/60">
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="flex h-full w-full flex-col justify-between text-left cursor-pointer"
                        >
                          <div>
                            <ProjectCover project={project} />
                            <p className="mt-4 font-mono text-[11px] tabular-nums text-[var(--t-accent)]">
                              {project.number} · {project.category}
                            </p>
                            <h3 className="mt-2 font-editorial text-2xl font-medium text-[var(--t-ink-strong)] group-hover:text-[var(--t-accent)] transition-colors">
                              {project.title}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[var(--t-ink-soft)]">
                              {project.shortDescription}
                            </p>
                          </div>
                          <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--t-ink)] group-hover:text-[var(--t-accent)]">
                            Open interactive demo <ArrowUpRight className="h-3.5 w-3.5" />
                          </span>
                        </button>
                      </SpotlightCard>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>

            {renderQuoteStrip(0)}
          </>
        )}

        {/* ==================== ABOUT PAGE (NO PORTRAIT — WORK PHOTOS ONLY) ==================== */}
        {page === 'about' && (
          <>
            <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
              <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-5 space-y-5">
                  <Reveal>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                        01. About Me
                      </p>
                      <h1 className="mt-3 font-editorial text-5xl sm:text-6xl font-medium leading-[0.98] text-[var(--t-ink-strong)]">
                        A little about{' '}
                        <span className="italic font-normal text-[var(--t-accent)]">my journey.</span>
                      </h1>
                    </div>
                  </Reveal>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                    {aboutWorkImages.map((img, idx) => (
                      <Reveal key={img.src} delay={idx * 100}>
                        <figure className="group overflow-hidden rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)]">
                          <div className="aspect-[16/10] overflow-hidden">
                            <ResilientImage
                              src={img.src}
                              alt={img.caption}
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            />
                          </div>
                          <figcaption className="border-t border-[var(--t-line-soft)] px-4 py-2.5 font-mono text-[11px] text-[var(--t-ink-muted)]">
                            {img.caption}
                          </figcaption>
                        </figure>
                      </Reveal>
                    ))}
                  </div>

                  <Reveal delay={280}>
                    <p className="text-xs leading-relaxed text-[var(--t-ink-muted)]">
                      {about.personalityNote.heading} {about.personalityNote.description}
                    </p>
                  </Reveal>
                </div>

                <div className="lg:col-span-7 space-y-6">
                  <Reveal delay={80}>
                    <p className="font-editorial text-2xl sm:text-[28px] leading-[1.4] text-[var(--t-ink-strong)]">
                      {about.lead}
                    </p>
                  </Reveal>

                  {about.paragraphs.map((paragraph, idx) => (
                    <Reveal key={idx} delay={120 + idx * 60}>
                      <p className="max-w-[65ch] text-[15px] leading-[1.85] text-[var(--t-ink-soft)]">
                        {paragraph}
                      </p>
                    </Reveal>
                  ))}

                  <Reveal delay={220}>
                    <div className="border-t border-[var(--t-line-soft)] pt-7">
                      <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                        Career Objective
                      </h2>
                      <p className="mt-3 text-sm leading-[1.8] text-[var(--t-ink-soft)]">
                        {profile.careerObjective}
                      </p>
                    </div>
                  </Reveal>

                  <Reveal delay={260}>
                    <dl className="grid grid-cols-1 gap-x-8 gap-y-5 border-t border-[var(--t-line-soft)] pt-7 sm:grid-cols-2">
                      {about.facts.map((fact) => (
                        <div key={fact.label}>
                          <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--t-ink-muted)]">
                            {fact.label}
                          </dt>
                          <dd className="mt-1 text-sm font-medium text-[var(--t-ink-strong)]">{fact.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </Reveal>

                  <Reveal delay={300}>
                    <div className="grid gap-6 border-t border-[var(--t-line-soft)] pt-7 sm:grid-cols-2">
                      <div>
                        <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                          Languages
                        </h2>
                        <ul className="mt-3 space-y-2 text-sm text-[var(--t-ink-soft)]">
                          {languages.map((lang) => (
                            <li key={lang.name} className="flex justify-between gap-4">
                              <span className="font-medium text-[var(--t-ink-strong)]">{lang.name}</span>
                              <span className="text-xs text-[var(--t-ink-muted)]">{lang.level}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                          Core Strengths
                        </h2>
                        <p className="mt-3 text-xs leading-[1.9] text-[var(--t-ink-soft)]">
                          {coreStrengths.join(' · ')}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                </div>
              </div>
            </section>
            {renderQuoteStrip(1)}
          </>
        )}

        {/* ==================== SKILLS PAGE ==================== */}
        {page === 'skills' && (
          <>
            <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
              <Reveal>
                <div className="max-w-2xl">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                    02. My Toolkit
                  </p>
                  <h1 className="mt-3 font-editorial text-5xl sm:text-6xl font-medium leading-[0.98] text-[var(--t-ink-strong)]">
                    Skills &amp;{' '}
                    <span className="italic font-normal text-[var(--t-accent)]">interests.</span>
                  </h1>
                  <p className="mt-4 text-[15px] leading-relaxed text-[var(--t-ink-soft)]">
                    A growing toolkit shaped by coursework, self-learning, and hands-on projects.
                  </p>
                </div>
              </Reveal>

              <div className="mt-12 divide-y divide-[var(--t-line-soft)] border-y border-[var(--t-line-soft)]">
                {skills.map((group, idx) => (
                  <Reveal key={group.number} delay={idx * 70}>
                    <article className="group grid gap-4 py-8 transition-transform duration-300 md:grid-cols-12 md:items-baseline md:gap-8 hover:translate-x-1">
                      <div className="md:col-span-4 flex items-baseline gap-4">
                        <span className="font-mono text-xs tabular-nums text-[var(--t-accent)]">
                          {group.number}
                        </span>
                        <h2 className="font-editorial text-2xl font-medium text-[var(--t-ink-strong)] group-hover:text-[var(--t-accent)] transition-colors">
                          {group.title}
                        </h2>
                      </div>
                      <div className="md:col-span-8 space-y-2">
                        <p className="text-[15px] text-[var(--t-ink)] leading-relaxed">
                          {group.items.join(' · ')}
                        </p>
                        <p className="text-xs text-[var(--t-ink-muted)]">{group.description}</p>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={200}>
                <div className="mt-12 grid gap-8 md:grid-cols-2">
                  <div>
                    <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                      Areas I&apos;m Exploring
                    </h2>
                    <p className="mt-3 text-sm leading-[1.9] text-[var(--t-ink-soft)]">
                      {exploringAreas.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                      Core Strengths
                    </h2>
                    <p className="mt-3 text-sm leading-[1.9] text-[var(--t-ink-soft)]">
                      {coreStrengths.join(' · ')}
                    </p>
                  </div>
                </div>
              </Reveal>
            </section>
            {renderQuoteStrip(2)}
          </>
        )}

        {/* ==================== PROJECTS PAGE (ALL 10 WITH COVERS) ==================== */}
        {page === 'projects' && (
          <>
            <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
              <Reveal>
                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                  <div className="max-w-xl">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                      03. Selected Projects
                    </p>
                    <h1 className="mt-3 font-editorial text-5xl sm:text-6xl font-medium leading-[0.98] text-[var(--t-ink-strong)]">
                      Things I&apos;ve{' '}
                      <span className="italic font-normal text-[var(--t-accent)]">been building.</span>
                    </h1>
                    <p className="mt-4 text-[15px] leading-relaxed text-[var(--t-ink-soft)]">
                      A selection of academic and practical projects exploring programming,
                      algorithms, and applied technology. Open any project for its interactive UI.
                    </p>
                  </div>

                  <div className="relative w-full lg:w-64 shrink-0">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--t-ink-muted)]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search projects..."
                      aria-label="Search projects"
                      className="w-full rounded-sm border border-[var(--t-line)] bg-[var(--t-surface)] py-2.5 pl-9 pr-3 text-sm text-[var(--t-ink-strong)] placeholder:text-[var(--t-ink-muted)] focus:border-[var(--t-accent)] focus:outline-none"
                    />
                  </div>
                </div>
              </Reveal>

              {/* Filter Tabs */}
              <Reveal delay={80}>
                <div
                  role="tablist"
                  aria-label="Filter projects by category"
                  className="mt-8 flex flex-wrap items-center gap-2"
                >
                  {PROJECT_CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    const count =
                      category === 'All'
                        ? projects.length
                        : projects.filter((p) => p.category === category).length;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedCategory(category)}
                        className={`min-h-[38px] rounded-sm px-3.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[var(--t-btn-bg)] text-[var(--t-btn-ink)]'
                            : 'border border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-ink-soft)] hover:border-[var(--t-accent)]/60 hover:text-[var(--t-ink-strong)]'
                        }`}
                      >
                        {category}{' '}
                        <span
                          className={`ml-1 font-mono tabular-nums ${
                            active ? 'opacity-70' : 'text-[var(--t-ink-muted)]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Reveal>

              {filteredProjects.length === 0 ? (
                <div className="mt-12 rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)] px-6 py-12 text-center">
                  <p className="text-sm text-[var(--t-ink-soft)]">
                    No projects match &ldquo;{searchQuery}&rdquo; in {selectedCategory}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                    }}
                    className="mt-4 rounded-sm border border-[var(--t-line)] px-4 py-2 text-xs font-medium text-[var(--t-accent)] hover:border-[var(--t-accent)] cursor-pointer"
                  >
                    Show all projects
                  </button>
                </div>
              ) : (
                <div className="mt-10 grid gap-6 md:grid-cols-2">
                  {filteredProjects.map((project, idx) => (
                    <Reveal key={project.id} delay={(idx % 4) * 70} className="h-full">
                      <SpotlightCard className="group h-full rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)] p-5 sm:p-6 transition-colors duration-200 hover:border-[var(--t-accent)]/55">
                        <div>
                          <div className="flex items-center justify-between gap-3 text-xs text-[var(--t-ink-muted)]">
                            <span className="truncate">
                              <span className="font-mono tabular-nums text-[var(--t-accent)] mr-2">
                                {project.number}
                              </span>
                              {project.kind}
                            </span>
                            <span className="shrink-0 font-mono tabular-nums text-[var(--t-ink-muted)]">
                              {project.year}
                            </span>
                          </div>

                          <div className="mt-4">
                            <ProjectCover project={project} />
                          </div>

                          <h2 className="mt-4 font-editorial text-2xl font-medium text-[var(--t-ink-strong)] group-hover:text-[var(--t-accent)] transition-colors">
                            {project.title}
                          </h2>
                          <p className="mt-2 text-sm leading-relaxed text-[var(--t-ink-soft)]">
                            {project.description}
                          </p>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--t-line-soft)] pt-4">
                          <p className="text-xs text-[var(--t-ink-muted)] truncate max-w-[60%]">
                            {project.tags.join(' · ')}
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="hover-line-sweep inline-flex min-h-[34px] items-center gap-1.5 text-xs font-medium text-[var(--t-accent)] transition-colors hover:text-[var(--t-ink-strong)] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Explore interactive UI
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </SpotlightCard>
                    </Reveal>
                  ))}
                </div>
              )}
            </section>
            {renderQuoteStrip(3)}
          </>
        )}

        {/* ==================== EDUCATION & CV PAGE (NO GPA/CGPA RESULTS) ==================== */}
        {page === 'education' && (
          <>
            <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
              <Reveal>
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                      04. Education &amp; CV
                    </p>
                    <h1 className="mt-3 font-editorial text-5xl sm:text-6xl font-medium leading-[0.98] text-[var(--t-ink-strong)]">
                      Learning is{' '}
                      <span className="italic font-normal text-[var(--t-accent)]">ongoing.</span>
                    </h1>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setCvOpen(true)}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[var(--t-line)] px-4 py-2 text-xs font-medium text-[var(--t-ink)] transition-all hover:border-[var(--t-accent)] hover:text-[var(--t-accent)] whitespace-nowrap cursor-pointer"
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      Preview CV
                    </button>
                    <a
                      href={profile.cvPdfUrl}
                      download="Prottoy-Sarker-CV.pdf"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[var(--t-btn-bg)] px-4 py-2 text-xs font-semibold text-[var(--t-btn-ink)] transition-all hover:bg-[var(--t-btn-hover)] hover:text-[#f7f4ee] dark:hover:text-[#0a0908] whitespace-nowrap"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Download CV (PDF)
                    </a>
                    <a
                      href={profile.videoResumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-[var(--t-line)] px-4 py-2 text-xs font-medium text-[var(--t-accent)] transition-all hover:border-[var(--t-accent)] whitespace-nowrap"
                    >
                      <PlayCircle className="h-4 w-4" aria-hidden="true" />
                      Video Resume
                    </a>
                  </div>
                </div>
              </Reveal>

              {/* Future Experience slot */}
              {experience.length > 0 && (
                <div className="mt-14">
                  <h2 className="font-editorial text-3xl font-medium text-[var(--t-ink-strong)]">Experience</h2>
                  <div className="mt-6 divide-y divide-[var(--t-line-soft)] border-y border-[var(--t-line-soft)]">
                    {experience.map((item) => (
                      <article
                        key={`${item.organization}-${item.period}`}
                        className="grid gap-3 py-6 md:grid-cols-12"
                      >
                        <span className="md:col-span-3 font-mono text-xs tabular-nums text-[var(--t-accent)]">
                          {item.period}
                        </span>
                        <div className="md:col-span-9">
                          <h3 className="text-base font-medium text-[var(--t-ink-strong)]">
                            {item.role} · {item.organization}
                          </h3>
                          <p className="mt-1.5 text-sm text-[var(--t-ink-soft)]">{item.summary}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-12 grid gap-12 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <Reveal>
                    <h2 className="font-editorial text-3xl font-medium text-[var(--t-ink-strong)]">Education</h2>
                  </Reveal>
                  <div className="mt-6 divide-y divide-[var(--t-line-soft)] border-y border-[var(--t-line-soft)]">
                    {education.map((edu, idx) => (
                      <Reveal key={edu.institution} delay={idx * 80}>
                        <article className="grid gap-2 py-6 transition-transform duration-200 hover:translate-x-1 sm:grid-cols-12 sm:gap-4">
                          <span className="sm:col-span-3 font-mono text-xs tabular-nums text-[var(--t-accent)] pt-1">
                            {edu.period}
                          </span>
                          <div className="sm:col-span-9">
                            <h3 className="font-editorial text-2xl font-medium text-[var(--t-ink-strong)]">
                              {edu.institution}
                            </h3>
                            <p className="mt-1 text-sm text-[var(--t-ink-soft)]">{edu.degree}</p>
                            {edu.detail && (
                              <p className="mt-1 text-xs text-[var(--t-ink-muted)]">{edu.detail}</p>
                            )}
                          </div>
                        </article>
                      </Reveal>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <Reveal>
                    <h2 className="font-editorial text-3xl font-medium text-[var(--t-ink-strong)]">
                      Certifications
                    </h2>
                  </Reveal>
                  <div className="mt-6 divide-y divide-[var(--t-line-soft)] border-y border-[var(--t-line-soft)]">
                    {certifications.map((cert, idx) => (
                      <Reveal key={cert.number} delay={idx * 65}>
                        <div className="flex items-baseline gap-4 py-4 text-sm text-[var(--t-ink)] transition-transform duration-200 hover:translate-x-1">
                          <span className="font-mono text-xs tabular-nums text-[var(--t-accent)] shrink-0">
                            {cert.number}
                          </span>
                          <span>{cert.title}</span>
                        </div>
                      </Reveal>
                    ))}
                  </div>

                  <Reveal delay={260}>
                    <div className="mt-8 rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--t-accent)]">
                        Original CV Attached
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--t-ink-soft)]">
                        Your uploaded 2-page PDF CV is directly wired for instant preview and
                        download on both desktop and mobile.
                      </p>
                    </div>
                  </Reveal>
                </div>
              </div>
            </section>
            {renderQuoteStrip(4)}
          </>
        )}

        {/* ==================== BEYOND CODE PAGE (ENRICHED PHOTO GALLERY) ==================== */}
        {page === 'beyond' && (
          <>
            <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
              <Reveal>
                <div className="max-w-2xl">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                    05. Beyond Code
                  </p>
                  <h1 className="mt-3 font-editorial text-5xl sm:text-6xl font-medium leading-[0.98] text-[var(--t-ink-strong)]">
                    Inspirations &amp;{' '}
                    <span className="italic font-normal text-[var(--t-accent)]">creative energy.</span>
                  </h1>
                  <p className="mt-4 text-[15px] leading-relaxed text-[var(--t-ink-soft)]">
                    Quiet landscapes, faith, gaming, photography, childhood nostalgia, and daily
                    reminders that shape how I think and build.
                  </p>
                </div>
              </Reveal>

              {/* Balanced 2x2 Editorial Photo Gallery (zero duplicates across site) */}
              <div className="mt-10 grid gap-5 md:grid-cols-2">
                {beyondGallery.map((item, idx) => (
                  <Reveal key={item.label} delay={idx * 85}>
                    <figure className="group relative h-full overflow-hidden rounded-lg border border-[var(--t-line)] aspect-[16/10]">
                      <ResilientImage
                        src={item.src}
                        alt={item.alt}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/30 to-transparent"
                      />
                      <figcaption className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-[#d4b483]">
                          {item.label}
                        </p>
                        <p className="mt-1 font-editorial italic text-lg sm:text-xl text-[#f6f2ea] leading-snug">
                          “{item.quote}”
                        </p>
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>

              {/* Symbols of Inspiration */}
              <div className="mt-16">
                <Reveal>
                  <h2 className="font-editorial text-2xl font-medium text-[var(--t-ink-strong)]">
                    Symbols of Inspiration
                  </h2>
                  <p className="mt-1 text-xs text-[var(--t-ink-muted)]">
                    Wisdom, devotion, strength, and compassion.
                  </p>
                </Reveal>
                <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
                  {devotionalInspirations.map((item, idx) => (
                    <Reveal key={item.id} delay={idx * 75}>
                      <article
                        className={`flex flex-col items-center justify-center rounded-lg border bg-[var(--t-surface)] px-4 py-9 text-center transition-transform duration-300 hover:-translate-y-1 ${item.accentClass}`}
                      >
                        <span
                          className="animate-gentle-float font-editorial text-4xl leading-none"
                          aria-hidden="true"
                        >
                          {item.symbol}
                        </span>
                        <h3 className="mt-4 font-editorial text-lg font-medium text-[var(--t-ink-strong)]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-[var(--t-ink-muted)]">{item.subtitle}</p>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </div>

              {/* A Little Nostalgia */}
              <div className="mt-16">
                <Reveal>
                  <h2 className="font-editorial text-2xl font-medium text-[var(--t-ink-strong)]">
                    A Little Nostalgia
                  </h2>
                  <p className="mt-1 text-xs text-[var(--t-ink-muted)]">
                    Inspired by the playful worlds that make childhood unforgettable.
                  </p>
                </Reveal>
                <Reveal delay={90}>
                  <div className="mt-6 divide-y divide-[var(--t-line-soft)] border-y border-[var(--t-line-soft)] md:grid md:grid-cols-5 md:divide-y-0 md:divide-x">
                    {nostalgiaGallery.map((card) => (
                      <article
                        key={card.id}
                        className="py-5 transition-colors duration-200 hover:bg-[var(--t-elevated)]/50 md:px-4 first:md:pl-0 last:md:pr-0"
                      >
                        <span className="font-mono text-xs tabular-nums text-[var(--t-accent)]">
                          {card.symbol}
                        </span>
                        <h3 className="mt-2 font-editorial text-lg font-medium text-[var(--t-ink-strong)]">
                          {card.title}
                        </h3>
                        <p className="mt-1 text-xs text-[var(--t-ink-muted)] leading-relaxed">
                          {card.subtitle}
                        </p>
                      </article>
                    ))}
                  </div>
                </Reveal>
              </div>

              {/* Stay Playful Closing Quote */}
              <Reveal delay={100}>
                <div className="mt-14 border-t border-[var(--t-line-soft)] pt-8 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                  <p className="font-editorial italic text-2xl text-[var(--t-ink)]">
                    “{quotes[5].text}”
                  </p>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--t-ink-muted)]">
                    {quotes[5].label}
                  </span>
                </div>
              </Reveal>
            </section>
          </>
        )}

        {/* ==================== CONTACT PAGE ==================== */}
        {page === 'contact' && (
          <>
            <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
              <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-5 space-y-6">
                  <Reveal>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--t-accent)]">
                        06. Get In Touch
                      </p>
                      <h1 className="mt-3 font-editorial text-5xl sm:text-6xl font-medium leading-[0.98] text-[var(--t-ink-strong)]">
                        Let&apos;s make{' '}
                        <span className="italic font-normal text-[var(--t-accent)]">something useful.</span>
                      </h1>
                      <p className="mt-4 text-[15px] leading-relaxed text-[var(--t-ink-soft)]">
                        Have a project idea, collaboration opportunity, or just want to talk about
                        technology? I&apos;d be glad to connect.
                      </p>
                    </div>
                  </Reveal>

                  <Reveal delay={100}>
                    <div className="divide-y divide-[var(--t-line-soft)] border-y border-[var(--t-line-soft)] text-sm">
                      <div className="flex items-center justify-between gap-3 py-4">
                        <a
                          href={`mailto:${profile.email}`}
                          className="inline-flex items-center gap-3 text-[var(--t-ink-strong)] hover:text-[var(--t-accent)] transition-colors min-w-0"
                        >
                          <Mail className="h-4 w-4 text-[var(--t-accent)] shrink-0" aria-hidden="true" />
                          <span className="truncate">{profile.email}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopy(profile.email, 'email')}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-sm border border-[var(--t-line)] px-2.5 py-1 text-xs text-[var(--t-ink-soft)] hover:border-[var(--t-accent)] hover:text-[var(--t-ink-strong)] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedKey === 'email' ? (
                            <>
                              <Check className="h-3 w-3 text-[var(--t-accent)]" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-3 py-4">
                        <a
                          href={`tel:${profile.phoneHref}`}
                          className="inline-flex items-center gap-3 text-[var(--t-ink-strong)] hover:text-[var(--t-accent)] transition-colors"
                        >
                          <Phone className="h-4 w-4 text-[var(--t-accent)] shrink-0" aria-hidden="true" />
                          <span className="tabular-nums">{profile.phone}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopy(profile.phone, 'phone')}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-sm border border-[var(--t-line)] px-2.5 py-1 text-xs text-[var(--t-ink-soft)] hover:border-[var(--t-accent)] hover:text-[var(--t-ink-strong)] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedKey === 'phone' ? (
                            <>
                              <Check className="h-3 w-3 text-[var(--t-accent)]" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy
                            </>
                          )}
                        </button>
                      </div>

                      <div className="flex items-center gap-3 py-4 text-[var(--t-ink)]">
                        <MapPin className="h-4 w-4 text-[var(--t-accent)] shrink-0" aria-hidden="true" />
                        <span>{profile.locationFull}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4 text-xs font-medium">
                        <a
                          href={profile.facebookUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[var(--t-ink)] hover:text-[var(--t-accent)] transition-colors"
                        >
                          <FacebookIcon className="h-4 w-4 text-[var(--t-accent)]" />
                          Facebook
                        </a>
                        <a
                          href={profile.instagramUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[var(--t-ink)] hover:text-[var(--t-accent)] transition-colors"
                        >
                          <InstagramIcon className="h-4 w-4 text-[var(--t-accent)]" />
                          Instagram
                        </a>
                        <a
                          href={profile.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[var(--t-ink)] hover:text-[var(--t-accent)] transition-colors"
                        >
                          <LinkedInIcon className="h-4 w-4 text-[var(--t-accent)]" />
                          LinkedIn
                        </a>
                        <a
                          href={profile.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[var(--t-ink)] hover:text-[var(--t-accent)] transition-colors"
                        >
                          <GitHubIcon className="h-4 w-4 text-[var(--t-accent)]" />
                          GitHub
                        </a>
                        <a
                          href={profile.videoResumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[var(--t-ink-muted)] hover:text-[var(--t-accent)] transition-colors"
                        >
                          <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Video Resume
                        </a>
                      </div>
                    </div>
                  </Reveal>
                </div>

                <Reveal delay={120} className="lg:col-span-7">
                  <form
                    onSubmit={(e) => void handleContactSubmit(e)}
                    className="rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)] p-6 sm:p-8 space-y-5"
                    noValidate
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="font-editorial text-3xl font-medium text-[var(--t-ink-strong)]">
                          Send a direct message
                        </h2>
                        <p className="mt-1 text-xs text-[var(--t-ink-muted)]">
                          No email app needed — your message goes straight to my private inbox.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInboxOpen(true)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border border-[var(--t-line)] px-3 py-1.5 text-xs text-[var(--t-ink-muted)] hover:border-[var(--t-accent)] hover:text-[var(--t-accent)] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
                        Owner Inbox
                      </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="flex flex-col gap-1.5 text-xs text-[var(--t-ink-soft)]">
                        Your Name
                        <input
                          type="text"
                          required
                          maxLength={CONTACT_MESSAGE_CONSTRAINTS.nameMax}
                          value={formName}
                          onChange={(e) => {
                            setFormName(e.target.value);
                            setFormSent(false);
                          }}
                          placeholder="Your name"
                          className="min-h-[44px] rounded-sm border border-[var(--t-line)] bg-[var(--t-canvas)] px-3.5 py-2.5 text-sm text-[var(--t-ink-strong)] placeholder:text-[var(--t-ink-muted)] focus:border-[var(--t-accent)] focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-1.5 text-xs text-[var(--t-ink-soft)]">
                        Your Email
                        <input
                          type="email"
                          required
                          maxLength={CONTACT_MESSAGE_CONSTRAINTS.emailMax}
                          value={formEmail}
                          onChange={(e) => {
                            setFormEmail(e.target.value);
                            setFormSent(false);
                          }}
                          placeholder="you@example.com"
                          className="min-h-[44px] rounded-sm border border-[var(--t-line)] bg-[var(--t-canvas)] px-3.5 py-2.5 text-sm text-[var(--t-ink-strong)] placeholder:text-[var(--t-ink-muted)] focus:border-[var(--t-accent)] focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="flex flex-col gap-1.5 text-xs text-[var(--t-ink-soft)]">
                      <span>
                        Subject <span className="text-[var(--t-ink-muted)]">(optional)</span>
                      </span>
                      <input
                        type="text"
                        maxLength={CONTACT_MESSAGE_CONSTRAINTS.subjectMax}
                        value={formSubject}
                        onChange={(e) => {
                          setFormSubject(e.target.value);
                          setFormSent(false);
                        }}
                        placeholder="Project collaboration, question, or just saying hi"
                        className="min-h-[44px] rounded-sm border border-[var(--t-line)] bg-[var(--t-canvas)] px-3.5 py-2.5 text-sm text-[var(--t-ink-strong)] placeholder:text-[var(--t-ink-muted)] focus:border-[var(--t-accent)] focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5 text-xs text-[var(--t-ink-soft)]">
                      <span className="flex items-center justify-between gap-2">
                        <span>Message</span>
                        <span className="font-mono text-[10px] tabular-nums text-[var(--t-ink-muted)]">
                          {formMessage.length} / {CONTACT_MESSAGE_CONSTRAINTS.messageMax}
                        </span>
                      </span>
                      <textarea
                        rows={5}
                        required
                        maxLength={CONTACT_MESSAGE_CONSTRAINTS.messageMax}
                        value={formMessage}
                        onChange={(e) => {
                          setFormMessage(e.target.value);
                          setFormSent(false);
                        }}
                        placeholder="Tell me about your project, idea, or question..."
                        className="rounded-sm border border-[var(--t-line)] bg-[var(--t-canvas)] px-3.5 py-2.5 text-sm text-[var(--t-ink-strong)] placeholder:text-[var(--t-ink-muted)] focus:border-[var(--t-accent)] focus:outline-none resize-y"
                      />
                    </label>

                    {formError && <p className="text-xs text-rose-600 dark:text-[#e0988d]">{formError}</p>}
                    {formSent && (
                      <p className="flex items-center gap-2 rounded-sm border border-[var(--t-accent)]/45 bg-[var(--t-accent-tint)] px-3.5 py-2.5 text-xs text-[var(--t-accent-soft)]">
                        <Check className="h-4 w-4 shrink-0 text-[var(--t-accent)]" aria-hidden="true" />
                        <span>
                          Message sent directly! Thanks for reaching out — I&apos;ll reply to your email soon.
                        </span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <button
                        type="submit"
                        disabled={formSubmitting}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[var(--t-btn-bg)] px-5 py-2.5 text-sm font-medium text-[var(--t-btn-ink)] transition-all hover:bg-[var(--t-btn-hover)] hover:text-[#f7f4ee] dark:hover:text-[#0a0908] hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 cursor-pointer"
                      >
                        {formSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" aria-hidden="true" />
                            Send Message
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={formSubmitting}
                        onClick={() => {
                          setFormName('');
                          setFormEmail('');
                          setFormSubject('');
                          setFormMessage('');
                          setFormError('');
                          setFormSent(false);
                        }}
                        className="text-xs text-[var(--t-ink-muted)] hover:text-[var(--t-ink-strong)] disabled:opacity-50 cursor-pointer"
                      >
                        Clear form
                      </button>
                    </div>
                  </form>
                </Reveal>
              </div>
            </section>
            {renderQuoteStrip(5)}
          </>
        )}
      </main>

      {/* QUIET FOOTER */}
      <footer className="relative z-10 border-t border-[var(--t-line-soft)] bg-[var(--t-canvas)] transition-colors duration-300">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 pt-7 pb-24 text-xs text-[var(--t-ink-muted)] sm:flex-row sm:items-center sm:px-8 sm:pb-16">
          <span>
            © {currentYear} {profile.fullName}
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={profile.facebookUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="inline-flex items-center gap-1.5 hover:text-[var(--t-accent)] transition-colors"
            >
              <FacebookIcon className="h-3.5 w-3.5" />
              <span>Facebook</span>
            </a>
            <a
              href={profile.instagramUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="inline-flex items-center gap-1.5 hover:text-[var(--t-accent)] transition-colors"
            >
              <InstagramIcon className="h-3.5 w-3.5" />
              <span>Instagram</span>
            </a>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="inline-flex items-center gap-1.5 hover:text-[var(--t-accent)] transition-colors"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="inline-flex items-center gap-1.5 hover:text-[var(--t-accent)] transition-colors"
            >
              <LinkedInIcon className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
            </a>
            <button
              type="button"
              onClick={() => setCvOpen(true)}
              className="hover:text-[var(--t-accent)] transition-colors cursor-pointer"
            >
              CV
            </button>
            <button
              type="button"
              onClick={() => setInboxOpen(true)}
              className="hover:text-[var(--t-accent)] transition-colors cursor-pointer"
            >
              Inbox
            </button>
            <ThemeToggle isDark={isDark} onToggle={toggleTheme} variant="inline" />
            {!showMascot && (
              <button
                type="button"
                onClick={() => setShowMascot(true)}
                className="inline-flex items-center gap-1.5 hover:text-[var(--t-accent)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Smile className="h-3.5 w-3.5 text-[var(--t-accent)]" aria-hidden="true" />
                <span>Show Buddy</span>
              </button>
            )}
            <button
              type="button"
              data-sound-ignore="true"
              onClick={toggleSound}
              aria-pressed={soundOn}
              className="inline-flex items-center gap-1.5 hover:text-[var(--t-accent)] transition-colors cursor-pointer"
              title={soundOn ? 'Mute click sound' : 'Enable click sound'}
            >
              {soundOn ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[var(--t-accent)]" aria-hidden="true" />
                  <span>Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sound Off</span>
                </>
              )}
            </button>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>Built with curiosity &amp; purpose.</span>
          </div>
        </div>
      </footer>

      {/* Floating Light/Dark Toggle (bottom-left) */}
      <ThemeToggle isDark={isDark} onToggle={toggleTheme} variant="floating" />

      {/* Persistent Walking, Talking, Laughing Cat Mascot (bottom-right) */}
      <CatMascot
        currentPage={page}
        visible={showMascot}
        onDismiss={() => setShowMascot(false)}
      />

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
      <InboxModal open={inboxOpen} onClose={() => setInboxOpen(false)} />
    </div>
  );
}
