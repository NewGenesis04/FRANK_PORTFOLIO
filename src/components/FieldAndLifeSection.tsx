import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Square,
  Volume2,
  RefreshCw,
  ArrowUpRight,
  X,
  ChevronLeft,
  ChevronRight,
  Expand,
} from 'lucide-react';
import { profile } from '../data/profile';
import {
  AfrobeatsEngine,
  CHORD_NAMES,
  VIBE_PRESETS,
  type GrooveLayer,
  type GrooveLayers,
  type GrooveVibe,
} from '../utils/afrobeatsEngine';

/**
 * Pure Web Audio Nigerian Afrobeats groove studio (zero external MP3s).
 * Features lookahead Lagos pocket swing, a 4-bar Afro-fusion progression
 * (Fm9 -> DbMaj7 -> Eb6/9 -> Cm7), woody FM log drum, talking-drum accents,
 * accented shekere, warm Rhodes, and a Highlife guitar pluck melody.
 */
function AfrobeatsGroovePad() {
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const [bar, setBar] = useState(0);
  const [vibe, setVibe] = useState<GrooveVibe>('lagos');
  const [layers, setLayers] = useState<GrooveLayers>({
    kick: true,
    logDrum: true,
    rim: true,
    shekere: true,
    chords: true,
  });

  const engineRef = useRef<AfrobeatsEngine | null>(null);

  useEffect(() => {
    const engine = new AfrobeatsEngine();
    engine.setOnStep((s, b) => {
      setStep(s);
      setBar(b);
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setLayers(layers);
  }, [layers]);

  useEffect(() => {
    engineRef.current?.setVibe(vibe);
  }, [vibe]);

  const togglePlay = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (playing) {
      engine.stop();
      setPlaying(false);
      setStep(-1);
      setBar(0);
    } else {
      engine.setLayers(layers);
      engine.setVibe(vibe);
      engine.start();
      setPlaying(true);
    }
  };

  const toggleLayer = (key: GrooveLayer) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activePreset = VIBE_PRESETS[vibe];

  return (
    <div className="rounded-2xl border border-ink/12 bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Volume2 className={`h-4 w-4 ${playing ? 'text-amber animate-pulse' : 'text-amber'}`} />
          <span className="text-[14px] font-semibold text-ink">
            {activePreset.label} · {activePreset.bpm} BPM
          </span>
        </div>

        <button
          type="button"
          onClick={togglePlay}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
            playing
              ? 'bg-amber text-[#0D0D0F]'
              : 'bg-ink text-ground hover:bg-amber hover:text-[#0D0D0F]'
          }`}
        >
          {playing ? (
            <>
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop groove
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              Play groove
            </>
          )}
        </button>
      </div>

      {/* Vibe switcher + live 4-bar chord progression readout */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full border border-ink/12 bg-ground p-0.5">
          {(['lagos', 'alte'] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setVibe(id)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                vibe === id
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-subtle hover:text-ink'
              }`}
            >
              {VIBE_PRESETS[id].label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 font-mono-tech text-[11px]">
          {CHORD_NAMES.map((chord, idx) => (
            <span
              key={chord}
              className={`rounded px-1.5 py-0.5 transition-colors ${
                playing && bar === idx
                  ? 'bg-amber/18 text-amber font-semibold'
                  : 'text-ink-subtle'
              }`}
            >
              {chord}
            </span>
          ))}
        </div>
      </div>

      {/* 16-step pulse rail */}
      <div className="mt-4 grid grid-cols-16 gap-1" aria-hidden="true">
        {Array.from({ length: 16 }).map((_, i) => (
          <div
            key={i}
            className={`h-2 rounded-full transition-colors duration-75 ${
              step === i
                ? 'bg-amber'
                : i % 4 === 0
                  ? 'bg-ink/20'
                  : 'bg-ink/8'
            }`}
          />
        ))}
      </div>

      {/* 5 Interactive Stem / Layer Toggles */}
      <div className="mt-4 flex flex-wrap gap-2">
        {(
          [
            ['kick', 'Kick'],
            ['logDrum', 'Log Drum'],
            ['rim', 'Afro Rim'],
            ['shekere', 'Shekere'],
            ['chords', 'Guitar & Keys'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => toggleLayer(key)}
            aria-pressed={layers[key]}
            className={`rounded-full px-3 py-1.5 text-[12px] font-mono-tech transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber ${
              layers[key]
                ? 'border border-amber/50 bg-amber/14 text-ink'
                : 'border border-ink/12 bg-ground text-ink-subtle'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function FieldAndLifeSection() {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const photos = profile.fieldNotes;
  const rowOne = photos.slice(0, 5);
  const rowTwo = photos.slice(5);

  const closeLightbox = () => {
    setLightboxIdx(null);
    requestAnimationFrame(() => lastTriggerRef.current?.focus());
  };

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight')
        setLightboxIdx((i) => (i === null ? null : (i + 1) % photos.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIdx, photos.length]);

  const activePhoto = lightboxIdx !== null ? photos[lightboxIdx] : null;

  const renderCard = (
    photo: (typeof photos)[number],
    origIdx: number,
    dupKey: string,
    isDuplicate: boolean
  ) => (
    <button
      key={`${dupKey}-${origIdx}`}
      type="button"
      tabIndex={isDuplicate ? -1 : 0}
      aria-hidden={isDuplicate ? true : undefined}
      onClick={(e) => {
        lastTriggerRef.current = e.currentTarget;
        setLightboxIdx(origIdx);
      }}
      aria-label={isDuplicate ? undefined : `View full photo: ${photo.caption} (${photo.place})`}
      className="group relative mr-3.5 shrink-0 overflow-hidden rounded-2xl border border-ink/12 bg-surface text-left transition-all duration-300 hover:border-amber/55 hover:shadow-[0_16px_38px_var(--theme-shadow)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
    >
      <div className="relative h-[200px] sm:h-[235px] overflow-hidden bg-ground">
        <img
          src={photo.src}
          alt={isDuplicate ? '' : `${photo.caption} — ${photo.place}`}
          loading="lazy"
          className="h-full w-auto max-w-none block transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#0D0D0F]/75 text-[#F4F0E8] opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
          <Expand className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="w-0 min-w-full px-3.5 py-2.5 border-t hairline">
        <p className="text-[12.5px] font-medium text-ink truncate">
          {photo.caption}
        </p>
        <p className="font-mono-tech text-[10.5px] text-ink-muted truncate mt-0.5">
          {photo.place}
        </p>
      </div>
    </button>
  );

  return (
    <section
      id="life"
      className="mx-auto max-w-[1040px] px-6 sm:px-8 py-20 sm:py-28 border-t hairline"
    >
      {/* Part 1: Two-Row Slow Infinite Marquee Gallery (Uniform Height, Zero Cropping, Tap to Enlarge) */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-[14px] font-medium text-amber mb-2">
            In the Field
          </p>
          <h2 className="font-display-condensed text-[34px] sm:text-[44px] leading-[1.02] text-ink">
            Rooms, conferences &amp; communities.
          </h2>
        </div>
        <div className="flex flex-col items-start sm:items-end gap-2">
          <p className="font-hand text-[22px] text-amber">
            Kigali, Shanghai, Dubai, Lagos — always building
          </p>
          <div className="flex items-center gap-3">
            <span className="text-[12px] text-ink-muted">Tap any photo to enlarge</span>
            <button
              type="button"
              onClick={() => setMarqueePaused((p) => !p)}
              aria-pressed={marqueePaused}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-surface px-3 py-1 text-[12px] font-medium text-ink transition-colors hover:border-amber/60 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber"
            >
              {marqueePaused ? (
                <>
                  <Play className="h-3 w-3 fill-current text-amber" />
                  Resume reel
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3 text-ink-muted" />
                  Pause reel
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div
        className={`marquee-shell relative -mx-6 sm:-mx-8 overflow-hidden space-y-3.5 py-1 ${
          lightboxIdx !== null || marqueePaused ? 'marquee-paused' : ''
        }`}
      >
        {/* Subtle edge fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20 bg-gradient-to-r from-ground to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20 bg-gradient-to-l from-ground to-transparent"
        />

        {/* Row 1: Drifting left */}
        <div className="marquee-track-left">
          {rowOne.map((photo, idx) => renderCard(photo, idx, 'r1a', false))}
          {rowOne.map((photo, idx) => renderCard(photo, idx, 'r1b', true))}
        </div>

        {/* Row 2: Drifting right */}
        <div className="marquee-track-right">
          {rowTwo.map((photo, idx) => renderCard(photo, idx + 5, 'r2a', false))}
          {rowTwo.map((photo, idx) => renderCard(photo, idx + 5, 'r2b', true))}
        </div>
      </div>

      {/* Full-Size Lightbox Modal */}
      {activePhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activePhoto.caption} — ${activePhoto.place}`}
          onClick={closeLightbox}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0D0D0F]/90 p-4 sm:p-8 backdrop-blur-xl"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] max-w-[92vw] flex-col items-center"
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeLightbox}
              aria-label="Close photo viewer"
              className="absolute -top-11 right-0 flex h-10 w-10 items-center justify-center rounded-full border border-[#F4F0E8]/20 bg-[#141418] text-[#F4F0E8] hover:border-[#E85D2A] hover:text-[#E85D2A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E85D2A]"
            >
              <X className="h-4 w-4" />
            </button>

            <img
              src={activePhoto.src}
              alt={`${activePhoto.caption} — ${activePhoto.place}`}
              className="max-h-[78vh] max-w-[88vw] sm:max-w-[78vw] w-auto rounded-2xl border border-[#F4F0E8]/15 shadow-[0_28px_80px_rgba(0,0,0,0.8)] object-contain"
            />

            <div className="mt-4 flex w-full items-center justify-between gap-4 text-[#F4F0E8]">
              <div>
                <p className="text-[15px] font-semibold">{activePhoto.caption}</p>
                <p className="font-mono-tech text-[12px] text-[#9C968E]">{activePhoto.place}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)
                  }
                  aria-label="Previous photo"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F4F0E8]/18 bg-[#141418] text-[#F4F0E8] hover:border-[#E85D2A] hover:text-[#E85D2A] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                  aria-label="Next photo"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F4F0E8]/18 bg-[#141418] text-[#F4F0E8] hover:border-[#E85D2A] hover:text-[#E85D2A] transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Part 2: Off the Clock — Music, Guitar, X Quotes & Buy Me a Malt */}
      <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Real Guitar-on-Keyboard Photo */}
        <figure className="lg:col-span-5 overflow-hidden rounded-2xl border border-ink/12 bg-surface flex flex-col">
          <img
            src="/images/frank-music.jpg"
            alt="Frank-Felix Felix's sunburst acoustic guitar resting on his keyboard"
            loading="lazy"
            className="h-64 lg:h-full w-full object-cover flex-1"
          />
          <figcaption className="px-4 py-3 text-[13px] text-ink-secondary border-t hairline flex items-center justify-between">
            <span>Off the clock — I love &amp; create Afrobeats</span>
            <span className="font-hand text-[19px] text-amber">guitar + keys</span>
          </figcaption>
        </figure>

        {/* Right: Afrobeats Pad + Real X Quotes + Buy Me a Malt */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <AfrobeatsGroovePad />

          {/* Real X Quote Easter Egg + Malt CTA */}
          <div className="rounded-2xl border border-ink/10 bg-surface/80 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <a
                  href={profile.identity.links.x}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono-tech text-[11.5px] text-ink-dim hover:text-amber transition-colors"
                >
                  @FrankFelixAI · on X
                </a>
                <button
                  type="button"
                  onClick={() =>
                    setQuoteIdx((i) => (i + 1) % profile.quotes.length)
                  }
                  className="inline-flex items-center gap-1.5 text-[12px] text-ink-dim hover:text-amber transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  another quote
                </button>
              </div>

              <blockquote className="text-[15.5px] sm:text-[16.5px] leading-[1.6] text-ink">
                &ldquo;{profile.quotes[quoteIdx]}&rdquo;
              </blockquote>
            </div>

            <div className="pt-4 border-t hairline flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13.5px] text-ink-dim">
                Enjoyed the work or learned from a workshop?
              </p>
              <a
                href={profile.identity.links.malt}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber/50 bg-amber/12 px-4 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:bg-amber hover:text-[#0D0D0F]"
              >
                Buy me a malt
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
