import { useId } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Single morphing Sun / Crescent Moon toggle button.
 * Click triggers a radial View Transition sweep across the viewport originating
 * from the exact center of this button.
 */
export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const maskId = useId();
  const isLight = theme === 'light';

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      title={isLight ? 'Dark mode' : 'Light mode'}
      className="group flex h-9 w-9 sm:h-[44px] sm:w-[44px] shrink-0 items-center justify-center rounded-full border border-ink/12 bg-surface/85 text-ink backdrop-blur-xl shadow-[0_10px_30px_var(--theme-shadow)] transition-all duration-200 hover:border-amber/55 hover:text-amber active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber cursor-pointer"
    >
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="overflow-visible transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: isLight ? 'rotate(0deg)' : 'rotate(-32deg)' }}
      >
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <circle
            cx={isLight ? '24' : '16.5'}
            cy={isLight ? '4' : '8.5'}
            r={isLight ? '0' : '6.2'}
            fill="black"
            className="transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        </mask>

        {/* Core sun / crescent moon disc */}
        <circle
          cx="12"
          cy="12"
          r={isLight ? '5' : '7.4'}
          fill="currentColor"
          mask={`url(#${maskId})`}
          className="transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />

        {/* Minimal crisp sun rays */}
        <g
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="origin-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            opacity: isLight ? 1 : 0,
            transform: isLight ? 'scale(1) rotate(0deg)' : 'scale(0.45) rotate(-45deg)',
          }}
        >
          <line x1="12" y1="1.8" x2="12" y2="3.8" />
          <line x1="12" y1="20.2" x2="12" y2="22.2" />
          <line x1="1.8" y1="12" x2="3.8" y2="12" />
          <line x1="20.2" y1="12" x2="22.2" y2="12" />
          <line x1="4.79" y1="4.79" x2="6.2" y2="6.2" />
          <line x1="17.8" y1="17.8" x2="19.21" y2="19.21" />
          <line x1="19.21" y1="4.79" x2="17.8" y2="6.2" />
          <line x1="6.2" y1="17.8" x2="4.79" y2="19.21" />
        </g>
      </svg>
    </button>
  );
}
