import type { CSSProperties } from 'react';

/**
 * High-stature editorial summary inspired by deckerj.com's tactile inline-pill statement:
 * clickable workplace logo pills + 3D animated verb/impact pills on hover.
 */
export function StatementSection() {
  return (
    <section
      aria-label="Executive summary"
      className="mx-auto max-w-[960px] px-6 sm:px-8 py-20 sm:py-28 text-center"
    >
      <p className="text-[18px] sm:text-[22px] leading-[2.1] text-ink-muted font-medium">
        Currently engineering AI at{' '}
        <a
          href="https://www.bfree.africa"
          target="_blank"
          rel="noreferrer"
          aria-label="BFREE website"
          className="pill-3d pill-3d-logo cursor-pointer px-3.5 py-1.5 align-middle mx-1 -rotate-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D2A]"
          style={{ '--pr': '-2.5deg' } as CSSProperties}
        >
          <img
            src="/images/logos/bfree.png"
            alt="BFREE"
            className="h-4 sm:h-[18px] w-auto object-contain"
          />
        </a>
        , previously{' '}
        <a
          href="https://www.rubies.ng"
          target="_blank"
          rel="noreferrer"
          aria-label="Rubies website"
          className="pill-3d pill-3d-logo cursor-pointer gap-1.5 px-3.5 py-1.5 align-middle mx-1 rotate-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D2A]"
          style={{ '--pr': '2.5deg' } as CSSProperties}
        >
          <img
            src="/images/logos/rubies-mark.png"
            alt=""
            aria-hidden="true"
            className="h-4 sm:h-[18px] w-4 sm:w-[18px] rounded-[4px] object-cover"
          />
          <span className="text-[14px] sm:text-[15px] font-bold tracking-tight text-[#0D0D0F] leading-none">
            Rubies
          </span>
        </a>{' '}
        &amp;{' '}
        <a
          href="https://www.qucoon.com"
          target="_blank"
          rel="noreferrer"
          aria-label="Qucoon website"
          className="pill-3d pill-3d-logo cursor-pointer gap-1.5 px-3.5 py-1.5 align-middle mx-1 -rotate-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D2A]"
          style={{ '--pr': '-2deg' } as CSSProperties}
        >
          <img
            src="/images/logos/qucoon-mark.png"
            alt=""
            aria-hidden="true"
            className="h-4 sm:h-[18px] w-auto object-contain"
          />
          <span className="text-[14px] sm:text-[15px] font-bold tracking-tight text-[#0D0D0F] leading-none">
            Qucoon
          </span>
        </a>
        , Lead Faculty at{' '}
        <a
          href="https://www.univaciti.com"
          target="_blank"
          rel="noreferrer"
          aria-label="Univaciti website"
          className="pill-3d pill-3d-logo cursor-pointer gap-1.5 px-3.5 py-1.5 align-middle mx-1 rotate-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E85D2A]"
          style={{ '--pr': '2deg' } as CSSProperties}
        >
          <img
            src="/images/logos/univaciti.png"
            alt=""
            aria-hidden="true"
            className="h-4 sm:h-[18px] w-4 sm:w-[18px] rounded-full object-cover"
          />
          <span className="text-[14px] sm:text-[15px] font-bold tracking-tight text-[#0D0D0F] leading-none">
            Univaciti
          </span>
        </a>
        .
      </p>

      <h2 className="mt-9 font-display-condensed text-[32px] sm:text-[48px] lg:text-[54px] leading-[1.32] text-ink">
        I{' '}
        <span
          className="pill-3d pill-3d-amber -rotate-1 px-4 sm:px-5 py-0.5 mx-1 align-baseline"
          style={{ '--pr': '-3deg' } as CSSProperties}
        >
          architect
        </span>{' '}
        cloud systems,{' '}
        <span
          className="pill-3d pill-3d-ivory rotate-1 px-4 sm:px-5 py-0.5 mx-1 align-baseline"
          style={{ '--pr': '3deg' } as CSSProperties}
        >
          ship
        </span>{' '}
        production agents, and{' '}
        <span
          className="pill-3d pill-3d-ember -rotate-1 px-4 sm:px-5 py-0.5 mx-1 align-baseline"
          style={{ '--pr': '-2.5deg' } as CSSProperties}
        >
          teach
        </span>{' '}
        engineers across{' '}
        <span
          className="pill-3d pill-3d-charcoal px-4 sm:px-5 py-0.5 mx-1 align-baseline"
          style={{ '--pr': '1.8deg' } as CSSProperties}
        >
          Africa &amp; beyond
        </span>
        .
      </h2>
    </section>
  );
}
