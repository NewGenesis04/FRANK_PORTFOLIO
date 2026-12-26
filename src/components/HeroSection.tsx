import { useEffect, useState } from 'react';
import { ArrowDownRight, Mail } from 'lucide-react';
import { profile } from '../data/profile';

function useLagosClock() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Africa/Lagos',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setTime(formatted);
      } catch {
        setTime('--:--:--');
      }
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return time;
}

export function HeroSection() {
  const lagosTime = useLagosClock();

  return (
    <section
      id="top"
      className="relative min-h-[88vh] sm:min-h-[92vh] flex flex-col justify-between overflow-hidden pt-20 pb-12 sm:pt-28 sm:pb-24"
    >
      {/* Quiet editorial masthead rail (single compact row even on 390px mobile) */}
      <div className="relative z-10 mx-auto w-full max-w-[1040px] px-5 sm:px-8">
        <div className="flex items-center justify-between gap-2 border-b hairline pb-4 sm:pb-5 text-[12.5px] sm:text-[13px] text-ink-muted">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-amber" />
            <span className="font-medium text-ink truncate">Frank-Felix Felix</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 text-[12px] sm:text-[13px]">
            <span>Lagos, NG</span>
            <span className="text-ink-subtle">/</span>
            <span className="text-ink tabular-nums">{lagosTime || 'WAT'} WAT</span>
          </div>
        </div>
      </div>

      {/* Main asymmetric hero composition */}
      <div className="relative z-10 mx-auto mt-7 sm:mt-14 w-full max-w-[1040px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left: Stature Headline & Actions */}
          <div className="lg:col-span-7">
            <p className="text-[14px] sm:text-[16px] text-ink-muted mb-3.5 sm:mb-4">
              Senior AI Engineer at{' '}
              <span className="text-ink font-medium">BFREE</span>
              <span className="mx-1.5 sm:mx-2 text-ink-subtle">·</span>
              10x Cloud Certified
              <span className="mx-1.5 sm:mx-2 text-ink-subtle">·</span>
              AWS Community Builder
            </p>

            <h1 className="font-display-condensed text-[38px] sm:text-[54px] lg:text-[64px] leading-[0.98] text-ink">
              Agentic AI, built for{' '}
              <span className="text-amber">production.</span>
            </h1>

            <p className="mt-4 sm:mt-6 max-w-[540px] text-[15.5px] sm:text-[18px] leading-[1.6] text-ink-body">
              Creative stuck in an AI engineer&apos;s clothing. I design multi-agent
              systems, low-latency RAG pipelines, and cloud-native ML infrastructure.
              I also teach others how to ship them.
            </p>

            <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 sm:px-6 py-3 text-[14px] sm:text-[14.5px] font-semibold text-ground transition-all duration-200 hover:bg-amber hover:text-[#0D0D0F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
              >
                Explore the work
                <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>

              <a
                href={`mailto:${profile.identity.email}`}
                className="inline-flex items-center gap-2 rounded-full border border-ink/18 bg-surface/85 px-5 py-3 text-[14px] font-medium text-ink backdrop-blur-md transition-colors hover:border-amber/65 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
              >
                <Mail className="h-4 w-4 text-amber" />
                Email Frank
              </a>
            </div>
          </div>

          {/* Right: Stylized Halftone Risograph Portrait + Handwritten Margin Note */}
          <div className="relative lg:col-span-5 flex flex-col items-center lg:items-end">
            <div className="relative w-[235px] sm:w-[340px] lg:w-[380px]">
              {/* Handwritten formal-name margin note (visible cleanly on both mobile and desktop) */}
              <div className="absolute -left-10 sm:-left-10 top-2 sm:top-6 z-20">
                <p className="font-hand text-[17px] sm:text-[22px] leading-[1.08] text-amber -rotate-6">
                  Frank-Felix Felix,
                  <br />
                  if we&apos;re being formal
                </p>
                <svg
                  width="56"
                  height="28"
                  viewBox="0 0 64 32"
                  fill="none"
                  aria-hidden="true"
                  className="ml-8 sm:ml-10 mt-0.5 sm:mt-1 text-amber"
                >
                  <path
                    d="M4 4C18 18 36 22 58 18"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M52 13L59 18L53 24"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Dedicated dark & light risograph halftone portraits (both pre-decoded for instant radial sweep) */}
              <img
                src="/images/frank-hero-dither.png"
                alt="Halftone editorial portrait of Frank-Felix Felix"
                width={760}
                height={760}
                className="hero-portrait-dark relative z-10 w-full h-auto select-none"
              />
              <img
                src="/images/frank-hero-dither-light.png"
                alt="Halftone editorial portrait of Frank-Felix Felix"
                width={760}
                height={760}
                className="hero-portrait-light relative z-10 w-full h-auto select-none"
              />

              {/* Subtle grounded greeting pill */}
              <div className="absolute right-0 sm:right-2 bottom-3 sm:bottom-6 z-20 flex items-center gap-2 rounded-full border border-ink/18 bg-surface/92 px-3 sm:px-3.5 py-1.5 backdrop-blur-md shadow-[0_10px_28px_var(--theme-shadow)]">
                <span className="h-2 w-2 rounded-full bg-amber" />
                <span className="text-[12px] sm:text-[13px] font-medium text-ink">
                  Everyone calls me Frank
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom hairline transition */}
      <div className="relative z-10 mx-auto mt-8 sm:mt-12 w-full max-w-[1040px] px-5 sm:px-8">
        <div className="border-t hairline" />
      </div>
    </section>
  );
}
