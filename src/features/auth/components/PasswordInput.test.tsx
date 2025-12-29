import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PasswordInput } from "./PasswordInput";

describe("PasswordInput", () => {
  it("renderiza el input de password y el toggle con accesibilidad correcta", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <PasswordInput value="" onChange={onChange} showRequirements={false} />
    );

    const input = screen.getByLabelText("Password");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("type", "password");

    // Debe existir un botón de toggle (mostrar/ocultar)
    const toggleBtn = screen.getByRole("button");
    expect(toggleBtn).toBeInTheDocument();
    // Su aria-label NO debe contener la palabra "password"
    const ariaLabel = toggleBtn.getAttribute("aria-label") || "";
    expect(ariaLabel.toLowerCase()).not.toContain("password");

    // Interacción básica para asegurar que el control está operativo
    await user.click(toggleBtn);
  });

  it("llama onChange cuando el usuario escribe", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <PasswordInput value="" onChange={onChange} showRequirements={false} />
    );

    const input = screen.getByLabelText("Password");
    await user.type(input, "abc123!");

    // onChange debe ser llamado con el valor actualizado (última llamada)
    expect(onChange).toHaveBeenCalled();
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1]?.[0];
    expect(lastCall).toBe("abc123!");
  });

  it("muestra los requisitos cuando showRequirements es true", () => {
    const onChange = vi.fn();

    render(
      <PasswordInput value="" onChange={onChange} showRequirements={true} />
    );

    // Se esperan los 5 requisitos visibles
    expect(screen.getByText(/at least 12 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/uppercase letter/i)).toBeInTheDocument();
    expect(screen.getByText(/lowercase letter/i)).toBeInTheDocument();
    expect(screen.getByText(/number/i)).toBeInTheDocument();
    expect(screen.getByText(/special character/i)).toBeInTheDocument();
  });

  it("muestra el indicador de fortaleza", () => {
    const onChange = vi.fn();

    render(
      <PasswordInput
        value="Valid123Pass!"
        onChange={onChange}
        showRequirements={true}
      />
    );

    // Debe existir un indicador de fortaleza y mostrar el nivel
    expect(screen.getByText(/strength/i)).toBeInTheDocument();
    // Para este valor, debería ser como mínimo 'medium'
    expect(screen.getByText(/medium/i)).toBeInTheDocument();
  });
});
