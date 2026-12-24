import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

function getResolvedTheme() {
  const stored = localStorage.getItem('color-scheme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function ThemeToggle({ compact = false }) {
  const [theme, setTheme] = useState(getResolvedTheme);

  useEffect(() => {
    const apply = (next) => {
      document.documentElement.classList.toggle('dark', next === 'dark');
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) {
        const stored = localStorage.getItem('color-scheme');
        meta.content = stored || 'light dark';
      }
      setTheme(next);
    };

    const onStorage = (e) => {
      if (e.key === 'color-scheme') apply(getResolvedTheme());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggle = () => {
    const current = getResolvedTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const sysTheme = sysDark ? 'dark' : 'light';

    if (next === sysTheme) {
      localStorage.removeItem('color-scheme');
    } else {
      localStorage.setItem('color-scheme', next);
    }

    document.documentElement.classList.toggle('dark', next === 'dark');
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = next === sysTheme ? 'light dark' : next;
    setTheme(next);
  };

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-600" />}
      {!compact && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  );
}
