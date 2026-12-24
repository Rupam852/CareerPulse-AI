import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

function getResolvedTheme() {
  const stored = localStorage.getItem('color-scheme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function ThemeToggle() {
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
      role="switch"
      aria-checked={isDark}
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className="relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border border-slate-200 bg-slate-100 p-1 transition-colors duration-200 hover:border-indigo-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800"
    >
      <span className="flex w-full items-center justify-between px-1 text-slate-400 dark:text-slate-500">
        <Sun className="h-3 w-3" aria-hidden="true" />
        <Moon className="h-3 w-3" aria-hidden="true" />
      </span>
      <span
        className={`absolute left-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200 dark:bg-indigo-600 ${
          isDark ? 'translate-x-6' : 'translate-x-0'
        }`}
      >
        {isDark ? (
          <Moon className="h-3.5 w-3.5 text-white" aria-hidden="true" />
        ) : (
          <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
        )}
      </span>
    </button>
  );
}
