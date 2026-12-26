import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Plus, Minus } from 'lucide-react';
import { profile } from '../data/profile';
import { AgentAnatomyDemo } from './AgentAnatomyDemo';

const COMPANY_LOGOS: Record<string, { src: string; alt: string; pillBg?: boolean }> = {
  bfree: { src: '/images/logos/bfree-mark.png', alt: 'BFREE', pillBg: true },
  rubies: { src: '/images/logos/rubies-mark.png', alt: 'Rubies' },
  qucoon: { src: '/images/logos/qucoon-mark.png', alt: 'Qucoon', pillBg: true },
  univaciti: { src: '/images/logos/univaciti.png', alt: 'Univaciti' },
  dsn: { src: '/images/logos/dsn-mark.png', alt: 'Data Scientists Network', pillBg: true },
};

/**
 * Clean expandable accordion work spine inspired by ileri.wtf:
 * collapsed by default so the page scans cleanly, with smooth spring expansion,
 * clickable company links, and the kinetic Rubies AgentAnatomyDemo tucked inside.
 */
export function ExperienceSection() {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="work"
      className="mx-auto max-w-[1040px] px-6 sm:px-8 py-20 sm:py-28 border-t hairline"
    >
      {/* Editorial Chapter Header + Frank Deep-Work Photo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end mb-14">
        <div className="lg:col-span-7">
          <p className="text-[14px] font-medium text-amber mb-3">
            Production AI &amp; Leadership
          </p>
          <h2 className="font-display-condensed text-[38px] sm:text-[52px] leading-[1.0] text-ink">
            Systems built for real users, live finance, and scale.
          </h2>
          <p className="mt-5 max-w-[540px] text-[16.5px] leading-[1.65] text-ink-muted">
            From enterprise multi-agent banking workflows on AWS Bedrock to training
            the next generation of African AI engineers—every chapter centers on moving
            models out of notebooks and into dependable production.
          </p>
        </div>

        <div className="lg:col-span-5">
          <figure className="relative overflow-hidden rounded-2xl border border-ink/12 bg-surface">
            <img
              src="/images/frank-deep-work.jpg"
              alt="Frank-Felix Felix focused at his workstation with headphones and laptop"
              loading="lazy"
              className="aspect-[4/3.15] w-full object-cover object-[50%_88%] grayscale-[15%] contrast-[1.04]"
            />
            <figcaption className="flex items-center justify-between px-4 py-2.5 text-[12.5px] text-ink-secondary border-t hairline">
              <span>Deep work — architecture &amp; shipping</span>
              <span className="text-[12px] text-ink-subtle">Lagos</span>
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Handwritten discovery cue echoing ileri.wtf */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <p className="font-hand text-[21px] text-amber">
          psst, tap a role to open it — Rubies has a live agent trace inside
        </p>
      </div>

      {/* Expandable Accordion Experience Spine (collapsed by default) */}
      <div className="divide-y divide-ink/10 border-y hairline">
        {profile.experience.map((item) => {
          const isOpen = Boolean(openIds[item.id]);
          const logo = COMPANY_LOGOS[item.id];

          return (
            <article key={item.id} className="py-1">
              <button
                type="button"
                onClick={() => toggle(item.id)}
                aria-expanded={isOpen}
                aria-controls={`exp-panel-${item.id}`}
                className="group flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:bg-ink/[0.03] px-3 -mx-3 rounded-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  {/* Company Emblem */}
                  {logo ? (
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ink/12 overflow-hidden ${
                        logo.pillBg ? 'bg-[#F4F0E8] p-1.5' : 'bg-[#141418]'
                      }`}
                    >
                      <img
                        src={logo.src}
                        alt=""
                        aria-hidden="true"
                        className="h-full w-full object-contain"
                      />
                    </span>
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ink/14 bg-surface font-display-condensed text-[15px] text-amber">
                      DS
                    </span>
                  )}

                  {/* Company + Role inline on desktop, stacked cleanly on mobile */}
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-3.5 min-w-0">
                    <span className="font-display-condensed text-[20px] sm:text-[22px] text-ink group-hover:text-amber transition-colors shrink-0">
                      {item.company}
                    </span>
                    <span className="text-[14px] sm:text-[15px] text-ink-muted truncate">
                      {item.role}
                    </span>
                    {item.featuredInteractive && !isOpen && (
                      <span className="hidden md:inline-flex items-center gap-1 rounded-full border border-amber/40 bg-amber/10 px-2.5 py-0.5 font-mono-tech text-[10.5px] text-amber shrink-0">
                        live demo
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: Period + Plus/Minus indicator */}
                <div className="flex items-center gap-4 shrink-0">
                  <span className="hidden md:inline font-mono-tech text-[12px] text-ink-subtle">
                    {item.period}
                  </span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                      isOpen
                        ? 'border-amber/50 bg-amber/12 text-amber'
                        : 'border-ink/12 bg-surface text-ink-muted group-hover:border-ink/28 group-hover:text-ink'
                    }`}
                  >
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`exp-panel-${item.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pb-7 pt-2 pl-0 sm:pl-[52px] pr-1">
                      <p className="text-[15.5px] leading-[1.68] text-ink-body max-w-[740px]">
                        {item.summary}
                      </p>

                      <ul className="mt-4 space-y-2 text-[14.5px] leading-[1.6] text-ink-muted max-w-[740px]">
                        {item.highlights.map((hl, i) => (
                          <li key={i} className="flex gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber/85" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-ink/10 bg-surface px-3 py-1 text-[12px] text-ink-secondary"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Kinetic interactive agent sandbox under Rubies */}
                      {item.featuredInteractive && <AgentAnatomyDemo />}

                      {/* Footer row matching ileri.wtf's clean link + location rail */}
                      <div className="mt-5 pt-4 border-t hairline flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3 text-[13px]">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex w-fit items-center gap-1 text-ink underline underline-offset-4 decoration-ink/30 hover:text-amber hover:decoration-amber transition-colors"
                        >
                          {item.url.replace(/^https?:\/\/(www\.)?/, '')}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                        <span className="font-mono-tech text-[12px] text-ink-subtle">
                          {item.location} · {item.period}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </article>
          );
        })}
      </div>
    </section>
  );
}
