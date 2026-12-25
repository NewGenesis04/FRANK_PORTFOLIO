import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { profile } from '../data/profile';
import { ProjectPreviewLab } from './ProjectPreviewLabs';

/**
 * Selected open-source & hackathon builds:
 * Left rail lists Frank's featured builds; right sticky rail (and mobile inline pop-out)
 * renders a live interactive mini-inference lab for each model.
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
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {project.stack.map((tech, idx) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-2 font-mono-tech text-[11.5px] text-ink-subtle"
                      >
                        {idx > 0 && <span className="text-ink-faint">·</span>}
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
                    {isMobileOpen ? 'Hide lab' : 'Try demo'}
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
                        <div className="flex items-center justify-between gap-3 pb-3.5 mb-4 border-b hairline">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber shrink-0" />
                            <span className="text-[14px] font-semibold text-ink truncate">
                              {project.title}
                            </span>
                          </div>
                          <span className="font-mono-tech text-[10.5px] text-ink-subtle shrink-0">
                            {project.metric}
                          </span>
                        </div>
                        <ProjectPreviewLab project={project} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Right: Sticky Editorial Interactive Lab Card (Desktop only) */}
        <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-28">
          <div className="rounded-2xl border border-ink/12 bg-surface p-5 sm:p-6 shadow-[0_20px_50px_var(--theme-shadow)]">
            <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b hairline">
              <div className="flex items-center gap-2 min-w-0">
                <span className="h-1.5 w-1.5 rounded-full bg-amber shrink-0" />
                <span className="text-[15px] font-semibold text-ink truncate">
                  {displayed.title}
                </span>
              </div>
              <a
                href={displayed.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono-tech text-[10.5px] text-ink-subtle hover:text-amber transition-colors shrink-0"
              >
                repo
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={displayed.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProjectPreviewLab project={displayed} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
