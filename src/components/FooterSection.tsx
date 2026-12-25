import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { profile } from '../data/profile';

const LINE_ONE = 'Frank-Felix';
const LINE_TWO = 'Felix';

/**
 * Full-bleed burnt-amber contrast footer:
 * - On mobile (< sm): Flush-left 2-line poster stack ("Frank-Felix" / "Felix") with
 *   a crisp "Back to top" pill tucked into the bottom-right negative space.
 * - On tablet/desktop (sm+): Giant single-line edge-to-edge "Frank-Felix Felix".
 * - Staggered spring entrance + per-letter hover hop/tilt + tap-to-ripple wave.
 */
export function FooterSection() {
  const wordRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [waveTick, setWaveTick] = useState(0);

  useEffect(() => {
    const el = wordRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setInView(true);
          }
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const triggerWave = () => {
    setWaveTick((t) => t + 1);
  };

  const renderChars = (text: string, offset: number) =>
    [...text].map((char, i) => {
      const idx = offset + i;
      return (
        <i
          key={`${idx}-${waveTick}`}
          className={`ft-letter ${waveTick > 0 ? 'ft-wave' : ''}`}
          style={
            {
              '--k': idx,
              '--hr': `${idx % 2 === 0 ? -5 : 5}deg`,
            } as React.CSSProperties
          }
        >
          {char}
        </i>
      );
    });

  return (
    <footer className="relative mt-16 bg-amber text-[#0D0D0F] overflow-hidden">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 pt-16 sm:pt-24 pb-8">
        {/* Top quiet invitation rail */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-10 sm:pb-16 text-[14px] font-medium text-[#0D0D0F]/85">
          <span>Open to high-impact AI architecture, speaking &amp; advisory.</span>
          <a
            href={`mailto:${profile.identity.email}`}
            className="underline underline-offset-4 decoration-[#0D0D0F]/40 hover:decoration-[#0D0D0F] font-semibold text-[#0D0D0F]"
          >
            {profile.identity.email}
          </a>
        </div>

        {/* Giant display wordmark: flush-left 2-line poster on mobile, full edge-to-edge on sm+ */}
        <div className="relative flex justify-start sm:justify-center pt-10 sm:pt-14 pb-8 sm:pb-10">
          <div
            ref={wordRef}
            role="button"
            tabIndex={0}
            onClick={triggerWave}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerWave();
              }
            }}
            aria-label="Frank-Felix Felix — tap to animate"
            className={`ft-word font-display-giant text-[#F4F0E8] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#0D0D0F] rounded-lg ${
              inView ? 'in' : ''
            }`}
          >
            <img
              src="/images/footer-headphones.png"
              alt=""
              aria-hidden="true"
              className="ft-hat pointer-events-none"
            />
            <span
              aria-hidden="true"
              className="flex flex-col sm:flex-row sm:items-baseline items-start leading-[0.84]"
            >
              <span className="whitespace-nowrap">{renderChars(LINE_ONE, 0)}</span>
              <i className="hidden sm:inline-block ft-letter ft-sp" aria-hidden="true" />
              <span className="whitespace-nowrap">{renderChars(LINE_TWO, LINE_ONE.length + 1)}</span>
            </span>
          </div>

          {/* Mobile back-to-top pill tucked cleanly into the bottom-right negative space beside "Felix" */}
          <a
            href="#top"
            aria-label="Back to top"
            className="sm:hidden absolute right-0 bottom-9 inline-flex items-center gap-1.5 rounded-full border border-[#0D0D0F]/25 bg-[#0D0D0F]/10 px-3.5 py-2 text-[12.5px] font-semibold text-[#0D0D0F] transition-colors active:bg-[#0D0D0F] active:text-[#F4F0E8]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Top
          </a>
        </div>

        {/* Bottom metadata rail: clean 3x2 grid on mobile (zero orphan), single row on sm+ */}
        <div className="mt-4 pt-5 border-t border-[#0D0D0F]/18 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 text-[13px] font-medium text-[#0D0D0F]/85">
          <div className="flex items-center justify-between sm:justify-start gap-x-4">
            <span>© 2026 {profile.identity.fullName}</span>
          </div>

          <nav
            aria-label="Social and machine-readable links"
            className="grid grid-cols-3 gap-x-4 gap-y-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2"
          >
            <a
              href={profile.identity.links.x}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F4F0E8] transition-colors"
            >
              X
            </a>
            <a
              href={profile.identity.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F4F0E8] transition-colors"
            >
              LinkedIn
            </a>
            <a
              href={profile.identity.links.github}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F4F0E8] transition-colors"
            >
              GitHub
            </a>
            <a
              href={profile.identity.links.medium}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F4F0E8] transition-colors"
            >
              Medium
            </a>
            <a
              href={profile.identity.links.sessionize}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#F4F0E8] transition-colors"
            >
              Sessionize
            </a>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noreferrer"
              className="font-mono-tech text-[12px] hover:text-[#F4F0E8] transition-colors"
            >
              /llms.txt
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
