import { useWeatherStore } from "../store/weatherStore";

export default function ToastContainer() {
  const toasts = useWeatherStore((s) => s.toasts);
  const removeToast = useWeatherStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.type}`}>
          <span className="toast-icon">
            {toast.type === "error" ? "⚠️" : toast.type === "success" ? "✓" : "ℹ️"}
          </span>
          <span className="toast-message">{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => removeToast(toast.id)}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
