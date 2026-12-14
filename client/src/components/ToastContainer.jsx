import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const STYLE_MAP = {
  success: {
    border: 'border-l-[#166534]',
    icon: <CheckCircle2 className="h-4 w-4 text-[#166534] shrink-0 mt-0.5" aria-hidden="true" />,
  },
  error: {
    border: 'border-l-[#B91C1C]',
    icon: <AlertCircle className="h-4 w-4 text-[#B91C1C] shrink-0 mt-0.5" aria-hidden="true" />,
  },
  info: {
    border: 'border-l-[#18181B]',
    icon: <Info className="h-4 w-4 text-[#18181B] shrink-0 mt-0.5" aria-hidden="true" />,
  },
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 pointer-events-none"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const style = STYLE_MAP[toast.type] || STYLE_MAP.info;
        return (
          <div
            key={toast.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-2.5 rounded-md border border-[#E5E4DF] border-l-4 ${style.border} bg-white px-3.5 py-3 text-[#18181B] shadow-sm transition-all`}
          >
            {style.icon}
            <div className="min-w-0 flex-1">
              {toast.title ? (
                <p className="text-xs font-semibold tracking-tight text-[#18181B]">
                  {toast.title}
                </p>
              ) : null}
              {toast.message ? (
                <p className="mt-0.5 text-sm leading-snug text-[#52525B] break-words">
                  {toast.message}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="rounded p-1 text-[#71717A] hover:bg-zinc-100 hover:text-[#18181B] focus:outline-none focus:ring-1 focus:ring-zinc-900"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
