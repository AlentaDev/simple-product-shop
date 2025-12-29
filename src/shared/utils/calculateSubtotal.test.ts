import { describe, it, expect } from "vitest";
import type { CartItem } from "@/shared/types";
import { calculateSubtotal } from "@/shared/utils/calculateSubtotal";

describe("calculateSubtotal", () => {
  it("retorna 0 para un array vacío", () => {
    expect(calculateSubtotal([])).toBe(0);
  });

  it("calcula el subtotal para un solo item", () => {
    const items: CartItem[] = [
      {
        product: {
          id: 1,
          name: "Test Product",
          price: 29.99,
          image: "test.jpg",
          description: "Test",
        },
        quantity: 2,
      },
    ];

    expect(calculateSubtotal(items)).toBe(59.98);
  });

  it("calcula el subtotal para múltiples items", () => {
    const items: CartItem[] = [
      {
        product: {
          id: 1,
          name: "Product 1",
          price: 10.0,
          image: "test1.jpg",
          description: "Test 1",
        },
        quantity: 3,
      },
      {
        product: {
          id: 2,
          name: "Product 2",
          price: 25.5,
          image: "test2.jpg",
          description: "Test 2",
        },
        quantity: 2,
      },
    ];

    // 10.00 * 3 = 30.00
    // 25.50 * 2 = 51.00
    // Total = 81.00
    expect(calculateSubtotal(items)).toBe(81.0);
  });
});
