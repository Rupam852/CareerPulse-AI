import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

function getSavedTheme() {
  try {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  } catch {
    return 'light';
  }
}

function applyThemeToDocument(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.content = theme;
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getSavedTheme);

  useEffect(() => {
    applyThemeToDocument(theme);

    const onStorage = (e) => {
      if (e.key === 'theme') {
        const next = getSavedTheme();
        applyThemeToDocument(next);
        setTheme(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [theme]);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', next);
    } catch {}
    applyThemeToDocument(next);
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
