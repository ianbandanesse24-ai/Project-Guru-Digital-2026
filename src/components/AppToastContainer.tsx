import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { APP_TOAST_EVENT, AppToastDetail } from '../lib/toast';

export const AppToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<AppToastDetail[]>([]);

  useEffect(() => {
    const handleToast = (e: Event) => {
      const custom = e as CustomEvent<AppToastDetail>;
      const item = custom.detail;
      if (!item || !item.message) return;

      setToasts((prev) => [...prev.slice(-3), item]);

      const timeout = item.duration ?? 4000;
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== item.id));
      }, timeout);
    };

    window.addEventListener(APP_TOAST_EVENT, handleToast);
    return () => window.removeEventListener(APP_TOAST_EVENT, handleToast);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          ) : toast.type === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#2B4D5F] dark:text-sky-400 shrink-0 mt-0.5" />
          );

        const borderClass =
          toast.type === 'success'
            ? 'border-emerald-200 dark:border-emerald-800/70'
            : toast.type === 'error'
            ? 'border-rose-200 dark:border-rose-800/70'
            : toast.type === 'warning'
            ? 'border-amber-200 dark:border-amber-800/70'
            : 'border-[#C8DCE6] dark:border-slate-700';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-white dark:bg-slate-900 border ${borderClass} shadow-lg text-xs text-slate-800 dark:text-slate-100`}
          >
            {icon}
            <p className="flex-1 leading-relaxed font-medium">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer shrink-0"
              aria-label="Tutup notifikasi"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
