import { describe, it, expect } from "vitest";
import { formatPrice } from "@/shared/utils/formatPrice";

describe("formatPrice", () => {
  it("formatea enteros como USD", () => {
    expect(formatPrice(12)).toBe("$12.00");
    expect(formatPrice(0)).toBe("$0.00");
  });

  it("formatea decimales con dos dígitos", () => {
    expect(formatPrice(12.5)).toBe("$12.50");
    expect(formatPrice(12.345)).toBe("$12.35"); // redondeo
    expect(formatPrice(29.99)).toBe("$29.99");
  });

  it("maneja números grandes con separador de miles", () => {
    expect(formatPrice(1999)).toBe("$1,999.00");
    expect(formatPrice(1234567.89)).toBe("$1,234,567.89");
  });
});
