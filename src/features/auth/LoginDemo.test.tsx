import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@sentry/react", () => ({
  setUser: vi.fn(),
}));

import * as Sentry from "@sentry/react";
import { LoginDemo } from "./LoginDemo";

const DEMO_EMAIL = "demo@example.com";

describe("LoginDemo Sentry user context", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("setUser is called on successful login", async () => {
    render(<LoginDemo />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /login/i });

    await userEvent.type(emailInput, DEMO_EMAIL);
    await userEvent.type(passwordInput, "StrongPassw0rd!");
    await userEvent.click(submitButton);

    expect(await screen.findByText(/login successful/i)).toBeInTheDocument();
    expect(Sentry.setUser).toHaveBeenCalledTimes(1);
    expect(Sentry.setUser).toHaveBeenCalledWith({
      email: DEMO_EMAIL,
      id: "demo-user-123",
    });
  });

  it("clears user on logout", async () => {
    render(<LoginDemo />);

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /login/i });

    await userEvent.type(emailInput, DEMO_EMAIL);
    await userEvent.type(passwordInput, "StrongPassw0rd!");
    await userEvent.click(submitButton);

    const logoutButton = await screen.findByRole("button", { name: /logout/i });
    await userEvent.click(logoutButton);

    expect(Sentry.setUser).toHaveBeenCalledTimes(2);
    expect(Sentry.setUser).toHaveBeenLastCalledWith(null);
  });
});

// eslint-disable-next-line sonarjs/no-hardcoded-passwords
const VALID_PASSWORD = "ValidPass123!";

// Utilidad para escribir en los campos
async function fillForm(email: string, password: string) {
  const user = userEvent.setup();
  const emailInput = screen.getByLabelText(/email/i);
  const passwordInput = screen.getByLabelText(/password/i);
  await user.clear(emailInput);
  await user.type(emailInput, email);
  await user.clear(passwordInput);
  await user.type(passwordInput, password);
}

describe("LoginDemo", () => {
  it("renderiza inputs de email y password", () => {
    render(<LoginDemo />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  it("botón deshabilitado cuando el form es inválido", async () => {
    render(<LoginDemo />);

    await fillForm("invalid-email", "short");

    const submitBtn = screen.getByRole("button", { name: /login/i });
    expect(submitBtn).toBeDisabled();
  });

  it("botón habilitado cuando el form es válido", async () => {
    render(<LoginDemo />);

    await fillForm(DEMO_EMAIL, VALID_PASSWORD);

    const submitBtn = screen.getByRole("button", { name: /login/i });
    expect(submitBtn).not.toBeDisabled();
  });

  it("muestra mensaje de éxito con email de demo", async () => {
    const user = userEvent.setup();
    render(<LoginDemo />);

    await fillForm(DEMO_EMAIL, VALID_PASSWORD);

    const submitBtn = screen.getByRole("button", { name: /login/i });
    await user.click(submitBtn);

    expect(screen.getByText(/login successful/i)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(DEMO_EMAIL, "i"))).toBeInTheDocument();
  });

  it("muestra mensaje de bloqueo después de 3 intentos fallidos", async () => {
    const user = userEvent.setup();
    render(<LoginDemo />);

    const submitBtn = screen.getByRole("button", { name: /login/i });

    // Intento 1 (fallido)
    await fillForm("user1@example.com", VALID_PASSWORD);
    await user.click(submitBtn);

    // Limpiar campos para intento 2
    await fillForm("user2@example.com", VALID_PASSWORD);
    await user.click(submitBtn);

    // Limpiar campos para intento 3
    await fillForm("user3@example.com", VALID_PASSWORD);
    await user.click(submitBtn);

    // Después del 3er intento, el formulario debe quedar bloqueado
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    expect(emailInput).toBeDisabled();
    expect(passwordInput).toBeDisabled();
    expect(submitBtn).toBeDisabled();
    expect(screen.getByText(/too many failed attempts/i)).toBeInTheDocument();

    // IMPORTANTE: NO intentar limpiar campos después de bloqueo
  });
});
