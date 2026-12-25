import { flushSync } from 'react-dom';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type Theme = 'dark' | 'light';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (origin?: { x: number; y: number }) => void;
}

const STORAGE_KEY = 'frank-portfolio-theme';

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Ignore storage access restrictions
  }
  return document.documentElement.classList.contains('light') ? 'light' : 'dark';
}

function applyThemeToDom(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('light', theme === 'light');
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Ignore storage access restrictions
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const transitionLockRef = useRef(false);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      if (transitionLockRef.current) return;

      const next: Theme = theme === 'dark' ? 'light' : 'dark';
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? 36;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      if (prefersReduced || typeof doc.startViewTransition !== 'function') {
        applyThemeToDom(next);
        setTheme(next);
        return;
      }

      const root = document.documentElement;
      root.style.setProperty('--theme-sweep-x', `${x}px`);
      root.style.setProperty('--theme-sweep-y', `${y}px`);
      root.style.setProperty('--theme-sweep-r', `${Math.ceil(maxRadius)}px`);
      root.classList.add('theme-sweeping');

      transitionLockRef.current = true;

      const transition = doc.startViewTransition(() => {
        applyThemeToDom(next);
        flushSync(() => {
          setTheme(next);
        });
      });

      transition.finished.finally(() => {
        root.classList.remove('theme-sweeping');
        transitionLockRef.current = false;
      });
    },
    [theme]
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
