// src/components/Toast.jsx — JavaScript / Notification Toast / React
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      className="fixed bottom-5 right-5 z-50 max-w-md animate-in fade-in slide-in-from-bottom-2"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-start gap-3 rounded-xl border bg-[#FFFFFF] p-4 shadow-lg ${
          isError ? 'border-[#DC2626]/30' : 'border-[#16A34A]/30'
        }`}
      >
        {isError ? (
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" />
        )}
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-semibold ${isError ? 'text-[#DC2626]' : 'text-[#16A34A]'}`}>
            {toast.title}
          </p>
          {toast.message && <p className="mt-0.5 text-xs text-[#64748B]">{toast.message}</p>}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded p-1 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

