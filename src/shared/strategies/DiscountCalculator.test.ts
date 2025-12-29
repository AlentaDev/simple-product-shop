import { describe, it, expect } from "vitest";
import type { CartItem } from "@/shared/types";
import { DiscountCalculator } from "./DiscountCalculator";
import { BulkDiscountStrategy } from "./BulkDiscountStrategy";
import { OrderDiscountStrategy } from "./OrderDiscountStrategy";

const makeItem = (overrides?: Partial<CartItem>): CartItem => ({
  product: {
    id: 1,
    name: "Test Product",
    price: 50,
    image: "img.jpg",
    description: "desc",
  },
  quantity: 1,
  ...overrides,
});

describe("DiscountCalculator", () => {
  const calculator = new DiscountCalculator([
    new BulkDiscountStrategy(),
    new OrderDiscountStrategy(),
  ]);

  it("retorna 0 para carrito vacío", () => {
    const items: CartItem[] = [];
    const subtotal = 0;

    const discount = calculator.calculate(items, subtotal);
    expect(discount).toBe(0);
  });

  it("aplica solo bulk discount cuando subtotal < $100", () => {
    const items: CartItem[] = [
      makeItem({
        quantity: 5,
        product: { id: 1, name: "A", price: 10, image: "", description: "" },
      }),
    ];
    const subtotal = 50; // 10 * 5

    const discount = calculator.calculate(items, subtotal);
    // Bulk: 10% de 50 = 5
    // Order: no aplica (subtotal < 100)
    expect(discount).toBeCloseTo(5);
  });

  it("aplica solo order discount cuando items no califican para bulk", () => {
    const items: CartItem[] = [
      makeItem({
        quantity: 3,
        product: { id: 1, name: "A", price: 50, image: "", description: "" },
      }),
    ];
    const subtotal = 150; // 50 * 3

    const discount = calculator.calculate(items, subtotal);
    // Bulk: no aplica (qty < 5)
    // Order: 15% de 150 = 22.5
    expect(discount).toBeCloseTo(22.5);
  });

  it("aplica ambos descuentos secuencialmente cuando ambos aplican", () => {
    const items: CartItem[] = [
      makeItem({
        quantity: 5,
        product: { id: 1, name: "A", price: 25, image: "", description: "" },
      }),
    ];
    const subtotal = 125; // 25 * 5

    const discount = calculator.calculate(items, subtotal);
    // 1. Bulk: 10% de 125 = 12.5 → queda 112.5
    // 2. Order: 15% de 112.5 = 16.875
    // Total: 12.5 + 16.875 = 29.375
    expect(discount).toBeCloseTo(29.375);
  });

  it("getBreakdown retorna array con nombre y monto de cada descuento", () => {
    const items: CartItem[] = [
      makeItem({
        quantity: 5,
        product: { id: 1, name: "A", price: 25, image: "", description: "" },
      }),
    ];
    const subtotal = 125;

    const breakdown = calculator.getBreakdown(items, subtotal);

    expect(breakdown).toHaveLength(2);
    expect(breakdown[0]).toEqual({
      name: "Bulk Discount",
      amount: expect.closeTo(12.5),
    });
    expect(breakdown[1]).toEqual({
      name: "Order Discount",
      amount: expect.closeTo(16.875),
    });
  });
});
