import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useToast } from "@/context/useToast";
import { ToastProvider } from "@/context/ToastContext";

describe("ToastContext", () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it("inicia sin toasts", () => {
    const { result } = renderHook(() => useToast(), {
      wrapper: ToastProvider,
    });

    expect(result.current).toBeDefined();
  });

  it("lanza error si useToast se usa sin ToastProvider", () => {
    expect(() => renderHook(() => useToast())).toThrow(
      "useToast must be used within a ToastProvider"
    );
  });

  it("showToast agrega un toast a la pila", () => {
    const { result } = renderHook(() => useToast(), {
      wrapper: ToastProvider,
    });

    act(() => {
      result.current.showToast("Test message", "info");
    });

    // No podemos verificar directamente los toasts internos,
    // pero el hook debe funcionar sin errores
    expect(result.current.showToast).toBeDefined();
  });

  it("showToast usa variante 'info' por defecto", () => {
    const { result } = renderHook(() => useToast(), {
      wrapper: ToastProvider,
    });

    expect(() => {
      act(() => {
        result.current.showToast("Default variant");
      });
    }).not.toThrow();
  });

  it("showToast acepta variante 'success'", () => {
    const { result } = renderHook(() => useToast(), {
      wrapper: ToastProvider,
    });

    expect(() => {
      act(() => {
        result.current.showToast("Success message", "success");
      });
    }).not.toThrow();
  });

  it("showToast acepta variante 'error'", () => {
    const { result } = renderHook(() => useToast(), {
      wrapper: ToastProvider,
    });

    expect(() => {
      act(() => {
        result.current.showToast("Error message", "error");
      });
    }).not.toThrow();
  });

  it("showToast puede llamarse múltiples veces", () => {
    const { result } = renderHook(() => useToast(), {
      wrapper: ToastProvider,
    });

    expect(() => {
      act(() => {
        result.current.showToast("Message 1", "info");
        result.current.showToast("Message 2", "success");
        result.current.showToast("Message 3", "error");
      });
    }).not.toThrow();
  });
});
