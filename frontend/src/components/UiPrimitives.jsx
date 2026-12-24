import { Children, isValidElement, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  History,
  Lightbulb,
  Loader2,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';

export const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-2xs outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-3 focus:ring-indigo-500/15 dark:border-slate-800 dark:bg-slate-950/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400';

export function SelectBox({ value, onChange, placeholder = 'Choose an option...', required = true, children }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const searchRef = useRef(null);
  const listboxId = useId();

  const items = useMemo(() => {
    const list = [];
    Children.forEach(children, (child) => {
      if (isValidElement(child) && child.type === 'option') {
        const optValue = child.props.value ?? '';
        const optLabel =
          typeof child.props.children === 'string'
            ? child.props.children
            : Array.isArray(child.props.children)
              ? child.props.children.join('')
              : String(child.props.children ?? optValue);
        list.push({ value: String(optValue), label: optLabel, disabled: Boolean(child.props.disabled) });
      }
    });
    return list;
  }, [children]);

  const selectedItem = items.find((i) => i.value === String(value ?? ''));
  const showSearch = items.length > 6;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.label.toLowerCase().includes(q));
  }, [items, query]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    if (showSearch) {
      requestAnimationFrame(() => searchRef.current?.focus());
    }
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open, showSearch]);

  const handleSelect = (optValue) => {
    onChange({ target: { value: optValue } });
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      {required && (
        <input
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value || ''}
          onChange={() => {}}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-0 opacity-0"
        />
      )}

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm shadow-2xs outline-none transition ${
          open
            ? 'border-indigo-500 bg-white ring-3 ring-indigo-500/15 dark:border-indigo-400 dark:bg-slate-950'
            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/80 dark:hover:border-slate-700'
        }`}
      >
        <span
          className={`truncate ${
            selectedItem ? 'font-medium text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {selectedItem ? selectedItem.label : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 dark:text-slate-500 ${
            open ? 'rotate-180 text-indigo-500 dark:text-indigo-400' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-xl shadow-slate-900/10 backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/95 dark:shadow-black/40">
          {showSearch && (
            <div className="border-b border-slate-200/80 p-2 dark:border-slate-800">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search options..."
                  className="w-full rounded-lg bg-slate-100/80 py-1.5 pl-8 pr-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-950"
                />
              </div>
            </div>
          )}

          <ul
            id={listboxId}
            role="listbox"
            className="auto-scrollbar max-h-60 overflow-y-auto p-1.5"
          >
            {filteredItems.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-slate-400 dark:text-slate-500">
                No matching options
              </li>
            ) : (
              filteredItems.map((item) => {
                const isSelected = item.value === String(value ?? '');
                return (
                  <li key={item.value} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      disabled={item.disabled}
                      onClick={() => handleSelect(item.value)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                        isSelected
                          ? 'bg-indigo-600/10 font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      {isSelected && <Check className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Card({ children, className = '' }) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 dark:border-slate-800/90 dark:bg-slate-900/80 ${className}`}
    >
      {children}
    </section>
  );
}

export function CardTitle({ icon: Icon, iconBg = 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400', subtitle, children }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      {Icon && (
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
      )}
      <div className="min-w-0">
        <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50">{children}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
    </div>
  );
}

const BADGE_STYLES = {
  neutral: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  primary: 'border-indigo-500/20 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400/20 dark:text-indigo-300',
  cyan: 'border-cyan-500/20 bg-cyan-500/10 text-cyan-700 dark:border-cyan-400/20 dark:text-cyan-300',
  success: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:text-emerald-300',
  warning: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:border-amber-400/25 dark:text-amber-300',
  danger: 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:border-rose-400/25 dark:text-rose-300',
};

export function Badge({ tone = 'neutral', icon: Icon, children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${BADGE_STYLES[tone] || BADGE_STYLES.neutral} ${className}`}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}

export function MetricTile({ label, value, sub, tone = 'primary' }) {
  const valueColors = {
    primary: 'text-indigo-600 dark:text-indigo-400',
    success: 'text-emerald-600 dark:text-emerald-400',
    cyan: 'text-cyan-600 dark:text-cyan-400',
    warning: 'text-amber-600 dark:text-amber-400',
  };
  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
      <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </div>
      <div className={`font-mono-num mt-1 break-words text-xl font-extrabold tracking-tight sm:text-2xl ${valueColors[tone] || valueColors.primary}`}>
        {value}
      </div>
      {sub && <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{sub}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon = Sparkles, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-950/30">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</div>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>
    </div>
  );
}

export function FormField({ label, hint, children }) {
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</label>
        {hint && <span className="text-[11px] text-slate-400">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function SubmitButton({ loading, icon: Icon, children, variant = 'primary' }) {
  const variants = {
    primary: 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20 text-white',
    emerald: 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20 text-white',
    sky: 'bg-sky-600 hover:bg-sky-700 shadow-sky-600/20 text-white',
  };
  return (
    <button
      type="submit"
      disabled={loading}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant] || variants.primary}`}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon && <Icon className="h-4 w-4" />}
      <span>{loading ? 'Processing...' : children}</span>
    </button>
  );
}

export function ResultSpinner({ message = 'Analyzing with Hybrid AI & ML Engine...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-12 text-center dark:border-slate-800 dark:bg-slate-950/50">
      <Loader2 className="mb-3 h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" />
      <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{message}</div>
      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Analyzing your career profile...
      </div>
    </div>
  );
}

export function ErrorBanner({ error }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs font-medium text-rose-700 dark:text-rose-300"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />
      <span>{error}</span>
    </div>
  );
}

export function ScoreProgress({ label, value, max = 100, tone = 'primary' }) {
  const num = Number(value) || 0;
  const pct = Math.max(0, Math.min(100, (num / max) * 100));
  const barColors = {
    primary: 'bg-indigo-600 dark:bg-indigo-500',
    success: 'bg-emerald-600 dark:bg-emerald-500',
    cyan: 'bg-cyan-600 dark:bg-cyan-500',
    warning: 'bg-amber-500',
  };
  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-600 dark:text-slate-400">{label}</span>
        <span className="font-mono-num font-bold text-slate-900 dark:text-slate-100">
          {num} / {max}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={num}
        aria-valuemin={0}
        aria-valuemax={max}
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColors[tone] || barColors.primary}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}

export function ExportPdfButton({ label = 'Export PDF' }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      <Printer className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}

export function HistoryPanel({ items, onSelect, onClear }) {
  if (!items?.length) return null;
  return (
    <div className="no-print mt-5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
      <div className="mb-2 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
          <History className="h-3.5 w-3.5" /> Recent History
        </span>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 transition hover:text-rose-500"
          >
            <Trash2 className="h-3 w-3" /> Clear
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.data)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-500/40 hover:bg-indigo-500/5 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300"
          >
            <span className="max-w-[160px] truncate">{item.label}</span>
            <span className="text-[10px] text-slate-400">{item.savedAt}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function FormActions({ loading, icon, submitLabel, onReset, onSample, variant = 'primary' }) {
  return (
    <div className="space-y-2.5 pt-1">
      <SubmitButton loading={loading} icon={icon} variant={variant}>
        {submitLabel}
      </SubmitButton>
      {(onReset || onSample) && (
        <div className="flex items-center justify-end gap-2">
          {onSample && (
            <button
              type="button"
              onClick={onSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              <span>Try Sample</span>
            </button>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function parseInsightPoints(content) {
  if (!content) return [];
  if (Array.isArray(content)) return content.map((item) => String(item).trim()).filter(Boolean);
  const text = String(content).trim();
  if (!text) return [];
  const lines = text
    .split(/\n+|(?=\s*(?:\d+[.)]\s+|•\s+|-\s+))/)
    .map((line) => line.replace(/^\s*(?:\d+[.)]|•|-)\s*/, '').trim())
    .filter(Boolean);
  if (lines.length > 1) return lines;
  const sentences = text
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter(Boolean);
  return sentences.length > 1 ? sentences : [text];
}

export function InsightSection({ title, content, tone = 'neutral' }) {
  const points = parseInsightPoints(content);
  if (!points.length) return null;

  const styles = {
    success: {
      box: 'border-emerald-500/25 bg-emerald-500/5',
      title: 'text-emerald-700 dark:text-emerald-400',
      dot: 'bg-emerald-500',
      Icon: CheckCircle2,
    },
    warning: {
      box: 'border-amber-500/25 bg-amber-500/5',
      title: 'text-amber-700 dark:text-amber-400',
      dot: 'bg-amber-500',
      Icon: AlertCircle,
    },
    danger: {
      box: 'border-rose-500/25 bg-rose-500/5',
      title: 'text-rose-700 dark:text-rose-400',
      dot: 'bg-rose-500',
      Icon: AlertCircle,
    },
    info: {
      box: 'border-indigo-500/25 bg-indigo-500/5',
      title: 'text-indigo-700 dark:text-indigo-400',
      dot: 'bg-indigo-500',
      Icon: Lightbulb,
    },
    neutral: {
      box: 'border-slate-200/90 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50',
      title: 'text-slate-800 dark:text-slate-200',
      dot: 'bg-slate-400',
      Icon: Lightbulb,
    },
  };

  const cfg = styles[tone] || styles.neutral;
  const Icon = cfg.Icon;

  return (
    <div className={`rounded-xl border p-4 ${cfg.box}`}>
      <div className={`mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${cfg.title}`}>
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{title}</span>
      </div>
      {points.length === 1 ? (
        <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">{points[0]}</p>
      ) : (
        <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {points.map((pt, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${cfg.dot}`} />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
