import { AlertTriangle, Loader2 } from 'lucide-react';

export const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-slate-900';

export function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/75 ${className}`}
    >
      {children}
    </div>
  );
}

export function CardTitle({ icon: Icon, iconColor = 'text-indigo-500', children }) {
  return (
    <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
      {Icon && <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} />}
      <span>{children}</span>
    </h3>
  );
}

export function FormField({ label, children }) {
  return (
    <div className="mb-4">
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
        {label}
      </label>
      {children}
    </div>
  );
}

export function SubmitButton({ loading, icon: Icon, children, gradient = 'from-indigo-600 to-cyan-600' }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${gradient} px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon && <Icon className="h-4 w-4" />}
      <span>{loading ? 'Processing...' : children}</span>
    </button>
  );
}

export function ResultSpinner({ message = 'Analyzing with Hybrid AI & ML Engine...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-10 text-center dark:border-slate-800 dark:bg-slate-950/50">
      <Loader2 className="mb-3 h-8 w-8 animate-spin text-indigo-500" />
      <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{message}</div>
      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Evaluating datasets &amp; OpenRouter AI fallback models...
      </div>
    </div>
  );
}

export function ErrorBanner({ error }) {
  if (!error) return null;
  return (
    <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs font-medium text-rose-600 dark:text-rose-400">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{error}</span>
    </div>
  );
}
