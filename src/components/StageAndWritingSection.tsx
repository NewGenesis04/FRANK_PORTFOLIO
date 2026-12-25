import { ArrowUpRight } from 'lucide-react';
import { profile } from '../data/profile';

export function StageAndWritingSection() {
  return (
    <section
      id="stage"
      className="mx-auto max-w-[1040px] px-6 sm:px-8 py-20 sm:py-28 border-t hairline"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Cropped Monochrome AWS Community Day Stage Anchor */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <p className="text-[14px] font-medium text-amber mb-3">
            Stage, Writing &amp; Voice
          </p>
          <h2 className="font-display-condensed text-[38px] sm:text-[48px] leading-[1.0] text-ink">
            Teaching what actually works in production.
          </h2>

          <figure className="mt-7 overflow-hidden rounded-2xl border border-ink/14 bg-surface shadow-[0_24px_60px_var(--theme-shadow)]">
            <img
              src="/images/frank-stage-aws.jpg"
              alt="Frank-Felix Felix speaking on stage at AWS Community Day West Africa"
              loading="lazy"
              className="w-full aspect-[4/5] object-cover object-top"
            />
            <figcaption className="flex items-center justify-between px-4 py-3 text-[12.5px] text-ink-secondary border-t hairline">
              <span>AWS Community Day West Africa</span>
              <span className="font-mono-tech text-[11px] text-amber">Lagos · 2026</span>
            </figcaption>
          </figure>
        </div>

        {/* Right: Clean Interactive Editorial Cards for Talks & Writing */}
        <div className="lg:col-span-7 space-y-12">
          {/* Speaking & Workshops */}
          <div>
            <div className="flex items-baseline justify-between mb-4">
              <h3 className="text-[15px] font-semibold text-ink">
                Speaking &amp; Workshops
              </h3>
              <a
                href={profile.identity.links.sessionize}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[13px] text-ink-dim hover:text-amber transition-colors"
              >
                Sessionize
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="space-y-3">
              {profile.speakingAndWriting.talks.map((talk) => (
                <a
                  key={talk.title}
                  href={talk.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group block rounded-2xl border border-ink/10 bg-surface/80 p-5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-amber/45 hover:bg-surface-hover hover:shadow-[0_14px_34px_var(--theme-shadow)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h4 className="text-[16.5px] font-semibold text-ink group-hover:text-amber transition-colors leading-snug">
                      {talk.title}
                    </h4>
                    <ArrowUpRight className="h-4 w-4 shrink-0 mt-0.5 text-ink-faint transition-all duration-300 group-hover:text-amber group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-[13px]">
                    <span className="font-medium text-amber/90">{talk.event}</span>
                    <span className="text-ink-faint">·</span>
                    <span className="font-mono-tech text-[11.5px] text-ink-dim">{talk.date}</span>
                  </div>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-ink-dim group-hover:text-ink-secondary transition-colors">
                    {talk.detail}
                  </p>
                </a>
              ))}
            </div>
          </div>

          {/* Writing & Media */}
          <div>
            <div className="flex items-baseline justify-between mb-4">
              <h3 className="text-[15px] font-semibold text-ink">
                Writing &amp; Media
              </h3>
              <a
                href={profile.identity.links.medium}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[13px] text-ink-dim hover:text-amber transition-colors"
              >
                Medium
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="space-y-3">
              {profile.speakingAndWriting.writing.map((item) => (
                <a
                  key={item.title}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group block rounded-2xl border border-ink/10 bg-surface/80 p-5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-amber/45 hover:bg-surface-hover hover:shadow-[0_14px_34px_var(--theme-shadow)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h4 className="text-[16px] font-semibold text-ink group-hover:text-amber transition-colors leading-snug">
                      {item.title}
                    </h4>
                    <ArrowUpRight className="h-4 w-4 shrink-0 mt-0.5 text-ink-faint transition-all duration-300 group-hover:text-amber group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-[13px]">
                    <span className="text-ink-secondary">{item.publication}</span>
                    <span className="text-ink-faint">·</span>
                    <span className="font-mono-tech text-[11.5px] text-ink-dim">{item.date}</span>
                  </div>
                  <p className="mt-2 text-[14px] leading-[1.6] text-ink-dim group-hover:text-ink-secondary transition-colors">
                    {item.detail}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
