import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Full-viewport ambient monochrome generative contour/particle field behind the entire site.
 * Much larger sweeping organic contours, kept whisper-subtle so typography and photography
 * stay razor-sharp while giving every section a cohesive, living generative texture.
 */
export function GenerativeEdgeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let w = 0;
    let h = 0;
    let mouseY = 0.5;
    let mouseX = 0.7;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX / Math.max(window.innerWidth, 1);
      mouseY = e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      const scrollShift = (window.scrollY || 0) * 0.00045;
      const span = Math.max(w, h);
      // Anchor slightly off-right/center so sweeping contours embrace the whole page
      const cx = w * (0.76 + (mouseX - 0.5) * 0.03);
      const cy = h * (0.46 + (mouseY - 0.5) * 0.04) - Math.sin(scrollShift) * 36;

      const rings = 22;
      const ringStep = Math.max(36, span * 0.042);
      const time = prefersReduced ? 0 : t * 0.00028 + scrollShift;

      const isLight = themeRef.current === 'light';
      const inkRgb = isLight ? '20, 20, 24' : '244, 240, 232';
      const amberRgb = isLight ? '217, 77, 26' : '232, 93, 42';

      for (let r = 0; r < rings; r++) {
        const baseRadius = 110 + r * ringStep;
        // Whisper-subtle alpha curve so it never competes with text
        const alpha = isLight
          ? Math.max(0.022, 0.085 - r * 0.0028)
          : Math.max(0.018, 0.088 - r * 0.003);
        ctx.beginPath();
        const steps = 128;
        for (let i = 0; i <= steps; i++) {
          const theta = (i / steps) * Math.PI * 2;
          const wave =
            Math.sin(theta * 3 + time + r * 0.28) * (12 + r * 1.4) +
            Math.cos(theta * 5 - time * 1.1 + r * 0.18) * 6;
          const rad = baseRadius + wave;
          const x = cx + Math.cos(theta) * rad * 1.32;
          const y = cy + Math.sin(theta) * rad * 0.76;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          r === 4 || r === 13
            ? `rgba(${amberRgb}, ${alpha * 1.35})`
            : `rgba(${inkRgb}, ${alpha})`;
        ctx.lineWidth = r % 5 === 0 ? 1 : 0.65;
        ctx.stroke();
      }

      // Sparse floating ASCII/dot stipples across the full viewport
      const glyphs = ['·', '·', '+', '·', '×', '·'];
      ctx.font = '10px "JetBrains Mono", monospace';
      for (let i = 0; i < 64; i++) {
        const angle = (i / 64) * Math.PI * 2 + time * 0.18;
        const dist = 160 + ((i * 73) % Math.floor(span * 0.85));
        const px = cx + Math.cos(angle) * dist * 1.25;
        const py = cy + Math.sin(angle) * dist * 0.78;
        if (px < 0 || px > w || py < 0 || py > h) continue;
        ctx.fillStyle =
          i % 11 === 0
            ? `rgba(${amberRgb}, ${isLight ? 0.36 : 0.34})`
            : `rgba(${inkRgb}, ${isLight ? 0.18 : 0.16})`;
        ctx.fillText(glyphs[i % glyphs.length], px, py);
      }

      if (!prefersReduced && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const startLoop = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(draw);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        // Reallocate canvas backing store to wipe any stale mobile GPU tile
        resize();
        startLoop();
      }
    };

    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        resize();
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pageshow', onPageShow);

    startLoop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-90"
    />
  );
}
