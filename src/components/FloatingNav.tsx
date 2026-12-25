import { useEffect, useRef, useState } from 'react';
import {
  Home,
  Briefcase,
  FolderGit2,
  Award,
  Mic2,
  Music,
  Copy,
  Check,
  Download,
  ExternalLink,
  Mail,
  X,
} from 'lucide-react';
import { buildLlmsMarkdown, profile } from '../data/profile';
import { ThemeToggle } from './ThemeToggle';

const NAV_ITEMS = [
  { id: 'top', label: 'Home', icon: Home },
  { id: 'work', label: 'Work', icon: Briefcase },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'credentials', label: 'Certs', icon: Award },
  { id: 'stage', label: 'Stage', icon: Mic2 },
  { id: 'life', label: 'Life', icon: Music },
];

export function FloatingNav() {
  const [compact, setCompact] = useState(false);
  const [activeId, setActiveId] = useState('top');
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setCompact(y > 110);

      const sections = NAV_ITEMS.map((item) => ({
        id: item.id,
        el: document.getElementById(item.id),
      })).filter((s) => s.el);

      let current = 'top';
      for (const s of sections) {
        const rect = s.el!.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.38) {
          current = s.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleCopyLlm = async () => {
    try {
      await navigator.clipboard.writeText(buildLlmsMarkdown(profile));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.open('/llms-full.txt', '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <header className="fixed top-4 left-0 right-0 z-50 flex justify-center px-2.5 sm:px-3 pointer-events-none">
      <div
        ref={popoverRef}
        className="relative flex items-center gap-1.5 sm:gap-2 pointer-events-auto max-w-full"
      >
        {/* Left Morphing Frosted Pill (poulo.site inspired) */}
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-0.5 rounded-full border border-ink/12 bg-surface/85 p-1 sm:p-1.5 backdrop-blur-xl shadow-[0_12px_36px_var(--theme-shadow)] transition-all duration-300"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeId === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                title={label}
                aria-label={label}
                className={`group flex items-center justify-center rounded-full text-[12px] sm:text-[13.5px] font-medium transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber ${
                  isActive
                    ? 'bg-ink/12 text-ink px-2 sm:px-3 py-1.5 sm:py-2 gap-1 sm:gap-1.5 min-h-[34px] sm:min-h-[40px]'
                    : 'text-ink-secondary hover:text-ink hover:bg-ink/6 min-h-[34px] min-w-[28px] sm:min-h-[40px] sm:min-w-[40px]'
                } ${!isActive && (compact ? 'px-1 sm:px-2.5 py-1.5 sm:py-2' : 'px-1 sm:px-3 py-1.5 sm:py-2 sm:gap-1.5')}`}
              >
                <Icon className="h-[15px] w-[15px] sm:h-4 sm:w-4 shrink-0" strokeWidth={1.75} />
                <span
                  className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${
                    isActive
                      ? 'max-w-[60px] sm:max-w-[76px] opacity-100 inline-block'
                      : compact
                        ? 'max-w-0 opacity-0 hidden sm:inline-block'
                        : 'max-w-[76px] opacity-100 hidden sm:inline-block'
                  }`}
                >
                  {label}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Single Morphing Dark / Light Mode Toggle */}
        <ThemeToggle />

        {/* Right High-Contrast GEO / Agentic Action Pill */}
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
          className="group flex items-center gap-1.5 sm:gap-2 rounded-full bg-ink pl-1 sm:pl-1.5 pr-2.5 sm:pr-4 py-1 sm:py-1.5 text-[12px] sm:text-[13.5px] font-semibold text-ground shadow-[0_10px_30px_var(--theme-shadow)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber cursor-pointer"
        >
          <span className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-ground text-ink">
            {/* Crisp dot-arrow mark echoing poulo.site */}
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <circle cx="4.5" cy="3.5" r="1.15" fill="currentColor" />
              <circle cx="7.2" cy="5.2" r="1.15" fill="currentColor" />
              <circle cx="9.8" cy="7" r="1.25" fill="var(--theme-amber)" />
              <circle cx="7.2" cy="8.8" r="1.15" fill="currentColor" />
              <circle cx="4.5" cy="10.5" r="1.15" fill="currentColor" />
            </svg>
          </span>
          <span className="font-mono-tech text-[11.5px] sm:text-[12.5px] tracking-tight">llms.txt</span>
        </button>

        {/* Agentic / GEO Profile Popover */}
        {menuOpen && (
          <div
            role="dialog"
            aria-label="Agent and recruiter profile actions"
            className="absolute right-0 top-14 w-[310px] sm:w-[340px] rounded-2xl border border-ink/14 bg-surface/98 p-4 shadow-[0_24px_60px_var(--theme-shadow-strong)] backdrop-blur-xl"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b hairline">
              <div>
                <p className="text-[13.5px] font-semibold text-ink">
                  Built for humans &amp; agents
                </p>
                <p className="text-[12px] text-ink-dim mt-0.5 leading-relaxed">
                  Grab Frank-Felix&apos;s structured CV in Markdown for LLMs, recruiters, or hiring pipelines.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1 text-ink-dim hover:bg-ink/8 hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={handleCopyLlm}
                className="flex w-full items-center justify-between rounded-xl bg-amber px-3.5 py-2.5 text-left text-[13px] font-semibold text-[#0D0D0F] transition-colors hover:bg-amber-soft cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied full Markdown CV' : 'Copy profile for LLMs'}
                </span>
                <span className="font-mono-tech text-[11px] opacity-80">.md</span>
              </button>

              <a
                href="/llms-full.txt"
                download="frank-felix-llms-full.txt"
                className="flex items-center justify-between rounded-xl border border-ink/10 bg-surface-raised px-3.5 py-2.5 text-[13px] text-ink transition-colors hover:border-ink/25 focus-visible:outline-2 focus-visible:outline-amber"
              >
                <span className="flex items-center gap-2">
                  <Download className="h-4 w-4 text-ink-muted" />
                  Download llms-full.txt
                </span>
                <span className="font-mono-tech text-[11px] text-ink-muted">.txt</span>
              </a>

              <a
                href="/llms.txt"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl px-3.5 py-2 text-[13px] text-ink-dim transition-colors hover:bg-ink/6 hover:text-ink"
              >
                <span className="flex items-center gap-2">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Inspect /llms.txt index
                </span>
              </a>

              <div className="my-1 border-t hairline" />

              <a
                href={`mailto:${profile.identity.email}`}
                className="flex items-center justify-between rounded-xl px-3.5 py-2 text-[13px] text-ink transition-colors hover:bg-ink/6"
              >
                <span className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-amber" />
                  Email {profile.identity.casualName}
                </span>
                <span className="font-mono-tech text-[11px] text-ink-dim">
                  {profile.identity.email}
                </span>
              </a>
            </div>
            <div role="status" aria-live="polite" className="sr-only">
              {copied ? 'Copied full Markdown CV to clipboard.' : ''}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
