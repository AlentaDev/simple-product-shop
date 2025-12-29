import { createContext } from "react";
import type { ToastVariant } from "@/shared/components/Toast";

export interface ToastContextType {
  showToast: (message: string, variant?: ToastVariant) => void;
}

export const ToastContext = createContext<ToastContextType | undefined>(
  undefined
);
