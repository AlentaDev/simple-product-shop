import { describe, it, expect } from "vitest";
import type { CartItem } from "@/shared/types";
import { calculateBulkDiscount } from "@/shared/utils/calculateBulkDiscount";
import { BUSINESS_RULES } from "@/shared/constants/businessRules";

describe("calculateBulkDiscount", () => {
  it("retorna 0 cuando el item tiene menos de 5 unidades", () => {
    const items: CartItem[] = [
      {
        product: {
          id: 1,
          name: "Product 1",
          price: 20.0,
          image: "test.jpg",
          description: "Test",
        },
        quantity: 4, // Menos de 5
      },
    ];

    expect(calculateBulkDiscount(items)).toBe(0);
  });

  it("aplica 10% de descuento cuando el item tiene exactamente 5 unidades", () => {
    const items: CartItem[] = [
      {
        product: {
          id: 1,
          name: "Product 1",
          price: 20.0,
          image: "test.jpg",
          description: "Test",
        },
        quantity: 5, // Exactamente el threshold
      },
    ];

    // Subtotal: 20 * 5 = 100
    // Descuento: 100 * 0.10 = 10
    const expectedDiscount =
      20.0 * 5 * BUSINESS_RULES.BULK_DISCOUNT.DISCOUNT_PERCENTAGE;
    expect(calculateBulkDiscount(items)).toBe(expectedDiscount);
  });

  it("aplica 10% de descuento cuando el item tiene más de 5 unidades", () => {
    const items: CartItem[] = [
      {
        product: {
          id: 1,
          name: "Product 1",
          price: 15.0,
          image: "test.jpg",
          description: "Test",
        },
        quantity: 8, // Más de 5
      },
    ];

    // Subtotal: 15 * 8 = 120
    // Descuento: 120 * 0.10 = 12
    const expectedDiscount =
      15.0 * 8 * BUSINESS_RULES.BULK_DISCOUNT.DISCOUNT_PERCENTAGE;
    expect(calculateBulkDiscount(items)).toBe(expectedDiscount);
  });

  it("aplica descuento solo a items que califican con 5+ unidades", () => {
    const items: CartItem[] = [
      {
        product: {
          id: 1,
          name: "Product 1",
          price: 10.0,
          image: "test1.jpg",
          description: "Test 1",
        },
        quantity: 3, // No califica
      },
      {
        product: {
          id: 2,
          name: "Product 2",
          price: 20.0,
          image: "test2.jpg",
          description: "Test 2",
        },
        quantity: 6, // Califica
      },
      {
        product: {
          id: 3,
          name: "Product 3",
          price: 30.0,
          image: "test3.jpg",
          description: "Test 3",
        },
        quantity: 2, // No califica
      },
    ];

    // Solo Product 2 califica:
    // Subtotal Product 2: 20 * 6 = 120
    // Descuento: 120 * 0.10 = 12
    const expectedDiscount =
      20.0 * 6 * BUSINESS_RULES.BULK_DISCOUNT.DISCOUNT_PERCENTAGE;
    expect(calculateBulkDiscount(items)).toBe(expectedDiscount);
  });

  it("retorna 0 cuando el array está vacío", () => {
    expect(calculateBulkDiscount([])).toBe(0);
  });
});
