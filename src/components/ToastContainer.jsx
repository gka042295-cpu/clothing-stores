import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-editorial border text-sm font-medium transition-all duration-300 ${
              isError
                ? 'bg-[#4A001F] text-white border-[#800020]'
                : isInfo
                ? 'bg-[#171717] text-white border-neutral-800'
                : 'bg-white text-[#171717] border-[#F8DCE5]'
            }`}
          >
            {isError ? (
              <AlertCircle className="w-4 h-4 text-[#F8DCE5] shrink-0" />
            ) : isInfo ? (
              <Info className="w-4 h-4 text-[#F8DCE5] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#800020] shrink-0" />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-60 hover:opacity-100 transition-opacity p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
