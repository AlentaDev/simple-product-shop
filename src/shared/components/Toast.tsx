import { useEffect } from "react";

export type ToastVariant = "success" | "error" | "info";

export interface ToastProps {
  message: string;
  variant: ToastVariant;
  onClose: () => void;
}

const variantClasses: Record<ToastVariant, string> = {
  success: "bg-green-100 text-green-900 border border-green-300",
  error: "bg-red-100 text-red-900 border border-red-300",
  info: "bg-blue-100 text-blue-900 border border-blue-300",
};

export function Toast({ message, variant, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`flex items-start gap-3 rounded-md px-4 py-3 shadow-sm ${variantClasses[variant]}`}
    >
      <span className="flex-1">{message}</span>
      <button
        type="button"
        className="font-semibold underline cursor-pointer hover:opacity-75 transition-opacity"
        onClick={onClose}
        aria-label="Close notification"
      >
        Close
      </button>
    </div>
  );
}
