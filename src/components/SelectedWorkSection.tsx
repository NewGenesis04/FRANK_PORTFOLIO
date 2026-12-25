import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { profile } from '../data/profile';

type ProjectItem = (typeof profile.projects)[number];

function ProjectVisualArtifact({ project }: { project: ProjectItem }) {
  if (project.visualKind === 'neuroscan') {
    const classes = [
      { label: 'No Tumor', pct: 98.4, active: true },
      { label: 'Glioma', pct: 0.9, active: false },
      { label: 'Meningioma', pct: 0.5, active: false },
      { label: 'Pituitary', pct: 0.2, active: false },
    ];
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between text-[11.5px] font-mono-tech text-ink-dim">
          <span>VGG16 · MRI T1-Contrast</span>
          <span className="text-amber">~98% val acc</span>
        </div>
        {/* Stylized axial brain scan contour */}
        <div className="flex items-center justify-center rounded-xl bg-ground p-5 border hairline">
          <svg viewBox="0 0 180 120" className="h-28 w-44 text-ink" aria-hidden="true">
            <ellipse cx="90" cy="60" rx="58" ry="46" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.2" fill="none" />
            <ellipse cx="90" cy="60" rx="44" ry="34" stroke="currentColor" strokeOpacity="0.14" strokeDasharray="3 3" fill="none" />
            <line x1="90" y1="16" x2="90" y2="104" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
            <circle cx="110" cy="48" r="11" stroke="var(--theme-amber)" strokeWidth="1.6" fill="var(--theme-amber)" fillOpacity="0.16" />
            <circle cx="110" cy="48" r="3" fill="var(--theme-amber)" />
            <text x="126" y="45" fill="var(--theme-amber)" fontSize="8" fontFamily="monospace">ROI</text>
          </svg>
        </div>
        <div className="space-y-2">
          {classes.map((c) => (
            <div key={c.label} className="space-y-1">
              <div className="flex justify-between text-[11.5px] font-mono-tech">
                <span className={c.active ? 'text-ink' : 'text-ink-faint'}>{c.label}</span>
                <span className={c.active ? 'text-amber' : 'text-ink-faint'}>{c.pct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-track overflow-hidden">
                <div
                  className={`h-full rounded-full ${c.active ? 'bg-amber' : 'bg-track-muted'}`}
                  style={{ width: `${Math.max(4, c.pct)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (project.visualKind === 'fraud') {
    const bars = [18, 22, 16, 28, 24, 92, 21, 19, 34, 86, 20, 25];
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between text-[11.5px] font-mono-tech text-ink-dim">
          <span>CatBoost · Lag Features</span>
          <span className="text-amber">2nd Runner-Up</span>
        </div>
        <div className="rounded-xl bg-ground p-5 border hairline">
          <div className="flex items-end justify-between gap-1.5 h-28">
            {bars.map((v, i) => {
              const flag = v > 70;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div
                    className={`w-full rounded-sm ${flag ? 'bg-amber' : 'bg-ink/22'}`}
                    style={{ height: `${v}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex justify-between font-mono-tech text-[10.5px] text-ink-faint">
            <span>tx_lag_1h</span>
            <span className="text-amber">2 anomalies flagged</span>
            <span>tx_lag_24h</span>
          </div>
        </div>
        <p className="font-mono-tech text-[11.5px] text-ink-dim">
          DataFestAfrica 2023 Datathon · Time-series transaction signals
        </p>
      </div>
    );
  }

  if (project.visualKind === 'mavunox') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between text-[11.5px] font-mono-tech text-ink-dim">
          <span>MavunoX · Yield Forecast</span>
          <span className="text-amber">AgriTech ML</span>
        </div>
        <div className="rounded-xl bg-ground p-5 border hairline">
          <svg viewBox="0 0 220 110" className="h-28 w-full text-ink" aria-hidden="true">
            <path
              d="M12 88 Q 55 72, 92 58 T 165 36 T 208 20"
              fill="none"
              stroke="var(--theme-amber)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M12 94 Q 55 82, 92 70 T 165 56 T 208 44"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeDasharray="4 4"
              strokeWidth="1.2"
            />
            <circle cx="165" cy="36" r="4" fill="var(--theme-amber)" />
            <circle cx="208" cy="20" r="4" fill="currentColor" />
          </svg>
        </div>
        <p className="font-mono-tech text-[11.5px] text-ink-dim">
          Crop yield modeling for sustainable agricultural planning
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-[11.5px] font-mono-tech text-ink-dim">
        <span>Wazobia · Housing Regression</span>
        <span className="text-amber">Lagos &amp; NG</span>
      </div>
      <div className="rounded-xl bg-ground p-5 border hairline">
        <svg viewBox="0 0 220 110" className="h-28 w-full text-ink" aria-hidden="true">
          {[
            [24, 82],
            [44, 74],
            [58, 70],
            [78, 60],
            [95, 58],
            [115, 49],
            [134, 44],
            [156, 36],
            [176, 30],
            [196, 22],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx % 3 === 0 ? 4 : 2.8}
              fill={idx % 3 === 0 ? 'var(--theme-amber)' : 'currentColor'}
              fillOpacity={idx % 3 === 0 ? 0.95 : 0.45}
            />
          ))}
          <line
            x1="18"
            y1="88"
            x2="204"
            y2="20"
            stroke="currentColor"
            strokeOpacity="0.3"
            strokeDasharray="3 3"
          />
        </svg>
      </div>
      <p className="font-mono-tech text-[11.5px] text-ink-dim">
        Gradient-boosted price modeling across Nigerian real estate
      </p>
    </div>
  );
}

/**
 * Selected open-source & hackathon builds inspired by jestsee.com's clean hover-preview list:
 * hovering dims siblings subtly and reveals a custom visual artifact card in the right rail.
 */
export function SelectedWorkSection() {
  const [activeId, setActiveId] = useState<string>(profile.projects[0].id);
  const [mobileOpenId, setMobileOpenId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const displayed =
    profile.projects.find((p) => p.id === (hoveredId ?? activeId)) ?? profile.projects[0];

  return (
    <section
      id="projects"
      className="mx-auto max-w-[1040px] px-6 sm:px-8 py-20 sm:py-28 border-t hairline"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
        <div>
          <p className="text-[14px] font-medium text-amber mb-3">
            Open &amp; Hackathon Builds
          </p>
          <h2 className="font-display-condensed text-[38px] sm:text-[50px] leading-[1.0] text-ink">
            Selected <span className="text-ink-dim font-normal">work</span>
          </h2>
        </div>

        <a
          href={profile.identity.links.github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[14px] text-ink-dim transition-colors hover:text-ink"
        >
          All 33 repos on GitHub
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Hover-Preview List on desktop, inline pop-out beneath each card on mobile */}
        <div
          className="lg:col-span-7 divide-y divide-ink/10 border-y hairline"
          onMouseLeave={() => setHoveredId(null)}
        >
          {profile.projects.map((project) => {
            const isFocused = (hoveredId ?? activeId) === project.id;
            const isDimmed = hoveredId !== null && hoveredId !== project.id;
            const isMobileOpen = mobileOpenId === project.id;

            return (
              <div
                key={project.id}
                onMouseEnter={() => {
                  setHoveredId(project.id);
                  setActiveId(project.id);
                }}
                onClick={() => {
                  setActiveId(project.id);
                  setMobileOpenId((prev) => (prev === project.id ? null : project.id));
                }}
                className={`group py-6 transition-opacity duration-200 cursor-pointer ${
                  isDimmed ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                    onFocus={() => setActiveId(project.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber rounded"
                  >
                    <h3
                      className={`text-[20px] sm:text-[22px] font-semibold transition-colors ${
                        isFocused || isMobileOpen
                          ? 'text-amber'
                          : 'text-ink group-hover:text-amber'
                      }`}
                    >
                      {project.title}
                    </h3>
                    <ArrowUpRight
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isFocused || isMobileOpen
                          ? 'text-amber translate-x-0.5 -translate-y-0.5'
                          : 'text-ink-subtle'
                      }`}
                    />
                  </a>
                  <span className="font-mono-tech text-[12.5px] text-ink-subtle shrink-0">
                    {project.year}
                  </span>
                </div>

                <p className="mt-2 text-[15px] leading-[1.6] text-ink-muted max-w-[540px]">
                  {project.oneLiner}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-tech text-[11.5px] text-ink-subtle"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Mobile inline pop-out toggle right beneath the card */}
                  <button
                    type="button"
                    aria-expanded={isMobileOpen}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveId(project.id);
                      setMobileOpenId((prev) => (prev === project.id ? null : project.id));
                    }}
                    className={`lg:hidden inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                      isMobileOpen
                        ? 'bg-amber/18 text-amber border border-amber/45'
                        : 'border border-ink/15 text-ink-muted'
                    }`}
                  >
                    {isMobileOpen ? 'Hide preview' : 'Preview'}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isMobileOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Mobile Inline Expanding Preview Card right beneath the active project */}
                <AnimatePresence initial={false}>
                  {isMobileOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      onClick={(e) => e.stopPropagation()}
                      className="lg:hidden overflow-hidden"
                    >
                      <div className="mt-4 rounded-2xl border border-ink/12 bg-surface p-5">
                        <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b hairline">
                          <span className="text-[14px] font-semibold text-ink">
                            {project.title}
                          </span>
                          <span className="rounded-full bg-amber/14 px-2.5 py-0.5 font-mono-tech text-[10.5px] text-amber">
                            {project.metric}
                          </span>
                        </div>
                        <ProjectVisualArtifact project={project} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Right: Sticky Editorial Preview Card (Desktop only) */}
        <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-ink/12 bg-surface p-6 shadow-[0_20px_50px_var(--theme-shadow)]">
            <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b hairline">
              <span className="text-[15px] font-semibold text-ink">
                {displayed.title}
              </span>
              <span className="rounded-full bg-amber/14 px-2.5 py-0.5 font-mono-tech text-[11px] text-amber">
                {displayed.metric}
              </span>
            </div>

            <ProjectVisualArtifact project={displayed} />
          </div>
        </div>
      </div>
    </section>
  );
}
