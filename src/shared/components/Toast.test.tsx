import { describe, it, expect, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toast } from "./Toast";

describe("Toast", () => {
  it("renderiza el mensaje con role alert y aria-live", () => {
    const onClose = vi.fn();

    render(
      <Toast message="Producto añadido" variant="success" onClose={onClose} />
    );

    const alert = screen.getByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent("Producto añadido");
    expect(alert).toHaveAttribute("aria-live", "assertive");
  });

  it.each([
    { variant: "success", expectedClass: "bg-green-100" },
    { variant: "error", expectedClass: "bg-red-100" },
    { variant: "info", expectedClass: "bg-blue-100" },
  ])(
    "aplica el color correcto según la variante %s",
    ({ variant, expectedClass }) => {
      render(
        <Toast
          message="Mensaje"
          variant={variant as "success" | "error" | "info"}
          onClose={vi.fn()}
        />
      );

      const alert = screen.getByRole("alert");
      expect(alert).toHaveClass(expectedClass);
    }
  );

  it("llama onClose cuando se hace click en cerrar", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<Toast message="Cerrar" variant="info" onClose={onClose} />);

    const closeButton = screen.getByRole("button", { name: /close/i });
    await user.click(closeButton);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("se auto cierra después de 3 segundos", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();

    render(<Toast message="Auto" variant="info" onClose={onClose} />);

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(onClose).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
