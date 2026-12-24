import { useEffect, useRef } from 'react';
import { CheckCircle2, CloudUpload, Rocket, ShieldCheck, Brain, Zap, X } from 'lucide-react';

export default function ServerWakeupDialog({ open, status, attempts, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const progress = status === 'online' ? 100 : Math.min(92, 18 + attempts * 14);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="server-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(92vw,460px)] rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
      >
        <X className="h-4 w-4" />
      </button>

      {status !== 'online' ? (
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <CloudUpload className="h-7 w-7 animate-pulse" />
          </div>
          <h1 id="server-dialog-title" className="text-lg font-bold">
            Waking Up AI Cloud Server...
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Hamara cloud backend sleep mode se activate ho raha hai (Render free-tier cold start). Isme aam taur par{' '}
            <strong>~30 se 45 seconds</strong> lagte hain.
          </p>

          <div className="mt-4 flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-600 dark:text-amber-400">
            <span className="h-2 w-2 animate-ping rounded-full bg-amber-500" />
            Pinging backend server... (Attempt {attempts})
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Explore Dashboard in Background
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 id="server-dialog-title" className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
            Backend Server Ready to Use!
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Backend cloud server successfully wake up ho chuka hai aur active hai. Ab aap saare AI &amp; ML tools seamlessly use kar sakte hain.
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 dark:border-slate-700 dark:bg-slate-800">
              <Zap className="h-3.5 w-3.5 text-cyan-500" /> Fast Responses
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 dark:border-slate-700 dark:bg-slate-800">
              <Brain className="h-3.5 w-3.5 text-purple-500" /> 8 ML Models
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 dark:border-slate-700 dark:bg-slate-800">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> 1.6M Datasets
            </span>
          </div>

          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:opacity-95"
          >
            <Rocket className="h-4 w-4" /> OK, Let&apos;s Start!
          </button>
        </div>
      )}
    </dialog>
  );
}
