import React from 'react';
import { useApp } from '../../context/useApp';
import { X, Sparkles, Info, AlertTriangle } from 'lucide-react';

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-20 right-4 z-[60] flex flex-col gap-2 w-[92vw] max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl shadow-xl border backdrop-blur-md animate-slide-in ${
              isSuccess
                ? 'bg-[#14251F]/95 text-white border-[#C8F169]/50'
                : isWarning
                ? 'bg-amber-50/95 text-amber-950 border-amber-300'
                : 'bg-white/95 text-[#14251F] border-slate-200'
            }`}
          >
            <div
              className={`p-1.5 rounded-xl shrink-0 ${
                isSuccess
                  ? 'bg-[#C8F169] text-[#14251F]'
                  : isWarning
                  ? 'bg-amber-200 text-amber-900'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {isSuccess ? (
                <Sparkles className="w-4 h-4" />
              ) : isWarning ? (
                <AlertTriangle className="w-4 h-4" />
              ) : (
                <Info className="w-4 h-4" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-extrabold leading-tight">{toast.title}</p>
              {toast.message && (
                <p
                  className={`text-[11px] mt-0.5 leading-snug ${
                    isSuccess ? 'text-emerald-100/85' : 'text-slate-600'
                  }`}
                >
                  {toast.message}
                </p>
              )}
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action.onClick();
                    dismissToast(toast.id);
                  }}
                  className={`mt-1.5 text-[11px] font-black underline underline-offset-2 ${
                    isSuccess ? 'text-[#C8F169]' : 'text-emerald-800'
                  }`}
                >
                  {toast.action.label}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className={`p-1 rounded-lg transition-colors shrink-0 ${
                isSuccess
                  ? 'text-emerald-200 hover:bg-emerald-900'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
