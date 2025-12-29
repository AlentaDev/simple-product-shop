import { describe, it, expect } from "vitest";
import { validatePassword } from "./validatePassword";

describe("validatePassword", () => {
  it("falla con menos de 12 caracteres", () => {
    const result = validatePassword("Short1!");

    expect(result.isValid).toBe(false);
    expect(result.errors).toContain(
      "Password must be at least 12 characters long"
    );
  });

  it("falla sin mayúscula", () => {
    const result = validatePassword("lowercase123!");

    expect(result.isValid).toBe(false);
    expect(result.errors).toContain(
      "Password must contain at least one uppercase letter"
    );
  });

  it("falla sin minúscula", () => {
    const result = validatePassword("UPPERCASE123!");

    expect(result.isValid).toBe(false);
    expect(result.errors).toContain(
      "Password must contain at least one lowercase letter"
    );
  });

  it("falla sin número", () => {
    const result = validatePassword("NoNumbersHere!");

    expect(result.isValid).toBe(false);
    expect(result.errors).toContain(
      "Password must contain at least one number"
    );
  });

  it("falla sin caracter especial", () => {
    const result = validatePassword("NoSpecial123");

    expect(result.isValid).toBe(false);
    expect(result.errors).toContain(
      "Password must contain at least one special character"
    );
  });

  it("strength es weak para passwords inválidos", () => {
    const result = validatePassword("short");

    expect(result.strength).toBe("weak");
  });

  it("strength es medium para passwords válidos de 12-15 caracteres", () => {
    const result = validatePassword("Valid123Pass!");

    expect(result.isValid).toBe(true);
    expect(result.strength).toBe("medium");
  });

  it("strength es strong para passwords válidos de 16+ caracteres", () => {
    const result = validatePassword("VeryStrong123Pass!");

    expect(result.isValid).toBe(true);
    expect(result.strength).toBe("strong");
  });

  it("password válido retorna isValid true y errors vacío", () => {
    const result = validatePassword("ValidPass123!");

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
  });
});
