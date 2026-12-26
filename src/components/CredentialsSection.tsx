import { ArrowUpRight, GraduationCap } from 'lucide-react';
import { profile } from '../data/profile';

/**
 * Clean architectural credential ledger for 10x Cloud Certifications (5x AWS · 4x Azure · 1x Google Cloud),
 * plus dedicated Education and Recognition cards — zero cluttered badge wall.
 */
export function CredentialsSection() {
  return (
    <section
      id="credentials"
      className="mx-auto max-w-[1040px] px-6 sm:px-8 py-20 sm:py-28 border-t hairline"
    >
      <div className="flex flex-wrap items-end justify-between gap-6 mb-14">
        <div>
          <p className="text-[14px] font-medium text-amber mb-3">
            Verified Depth · Multi-Cloud
          </p>
          <h2 className="font-display-condensed text-[38px] sm:text-[52px] leading-[1.0] text-ink">
            10x Cloud Certified.
          </h2>
        </div>

        <p className="max-w-[400px] text-[15px] leading-[1.6] text-ink-dim">
          Professional-tier architecture, advanced networking, and machine learning
          specialties across AWS, Microsoft Azure, and Google Cloud.
        </p>
      </div>

      {/* Two-Column Architectural Spec Ledger */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* AWS Column */}
        <div className="rounded-2xl border border-ink/10 bg-surface/80 p-6 sm:p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber/35 hover:shadow-[0_18px_44px_var(--theme-shadow)]">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 pb-4 border-b hairline">
            <h3 className="font-display-condensed text-[24px] text-ink">
              Amazon Web Services
            </h3>
            <span className="font-mono-tech text-[13px] text-amber whitespace-nowrap shrink-0">5x Certified</span>
          </div>

          <ul className="mt-3 divide-y divide-ink/8">
            {profile.certifications.aws.map((cert) => {
              const hasUrl = Boolean(cert.url);
              return (
                <li key={cert.name}>
                  <a
                    href={hasUrl ? cert.url : '#credentials'}
                    target={hasUrl ? '_blank' : undefined}
                    rel={hasUrl ? 'noreferrer' : undefined}
                    onClick={hasUrl ? undefined : (e) => e.preventDefault()}
                    aria-disabled={!hasUrl}
                    className="group -mx-2.5 px-2.5 py-3.5 rounded-lg flex items-baseline justify-between gap-4 transition-colors duration-200 hover:bg-ink/[0.04] focus-visible:outline-2 focus-visible:outline-amber"
                  >
                    <span className="text-[14.5px] leading-snug text-ink/90 transition-colors group-hover:text-amber">
                      {cert.name}
                    </span>
                    <span className="shrink-0 inline-flex items-center gap-1 font-mono-tech text-[11.5px] text-ink-muted transition-colors group-hover:text-amber">
                      <span>{cert.tier}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle opacity-60 transition-all duration-200 group-hover:opacity-100 group-hover:text-amber group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Azure + Google Cloud Column (5 items matching AWS's 5 items) */}
        <div className="rounded-2xl border border-ink/10 bg-surface/80 p-6 sm:p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_18px_44px_var(--theme-shadow)]">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 pb-4 border-b hairline">
            <h3 className="font-display-condensed text-[24px] text-ink">
              Azure &amp; Google Cloud
            </h3>
            <span className="font-mono-tech text-[13px] text-amber whitespace-nowrap shrink-0">4x Azure · 1x GCP</span>
          </div>

          <ul className="mt-3 divide-y divide-ink/8">
            {[...profile.certifications.azure, ...profile.certifications.gcp].map((cert) => {
              const hasUrl = Boolean(cert.url);
              return (
                <li key={cert.name}>
                  <a
                    href={hasUrl ? cert.url : '#credentials'}
                    target={hasUrl ? '_blank' : undefined}
                    rel={hasUrl ? 'noreferrer' : undefined}
                    onClick={hasUrl ? undefined : (e) => e.preventDefault()}
                    aria-disabled={!hasUrl}
                    className="group -mx-2.5 px-2.5 py-3.5 rounded-lg flex items-baseline justify-between gap-4 transition-colors duration-200 hover:bg-ink/[0.04] focus-visible:outline-2 focus-visible:outline-amber"
                  >
                    <span className="text-[14.5px] leading-snug text-ink/90 transition-colors group-hover:text-amber">
                      {cert.name}
                    </span>
                    <span className="shrink-0 inline-flex items-center gap-1 font-mono-tech text-[11.5px] text-ink-muted transition-colors group-hover:text-amber">
                      <span>{cert.tier}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle opacity-60 transition-all duration-200 group-hover:opacity-100 group-hover:text-amber group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Dedicated Education Pill + Recognition Strip */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-2xl border border-ink/10 bg-surface/80 px-6 py-5 flex items-center gap-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-amber/35">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber/30 bg-amber/10 text-amber">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[14.5px] font-semibold text-ink">
              {profile.identity.education.institution}
            </p>
            <p className="text-[13px] text-ink-secondary mt-0.5">
              {profile.identity.education.degree}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-ink/10 bg-surface-soft px-6 py-5 flex items-center transition-all duration-300 hover:border-ink/22">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-ink-secondary">
            {profile.certifications.honors.map((honor, idx) => (
              <span key={honor} className="inline-flex items-center gap-2.5">
                {idx > 0 && <span className="text-ink-faint hidden sm:inline">·</span>}
                <span className={idx === 0 ? 'text-ink font-semibold' : ''}>
                  {honor}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
