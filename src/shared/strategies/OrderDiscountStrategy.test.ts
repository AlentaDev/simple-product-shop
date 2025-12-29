import { describe, it, expect } from "vitest";
import type { CartItem } from "@/shared/types";
import { BUSINESS_RULES } from "@/shared/constants/businessRules";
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

describe("OrderDiscountStrategy", () => {
  const strategy = new OrderDiscountStrategy();

  it("tiene el nombre correcto", () => {
    expect(strategy.name).toBe("Order Discount");
  });

  it("no aplica si el subtotal es menor al umbral", () => {
    const items: CartItem[] = [
      makeItem({
        quantity: 1,
        product: { id: 1, name: "A", price: 50, image: "", description: "" },
      }),
    ];
    const subtotal = 90;

    expect(strategy.isApplicable(items, subtotal)).toBe(false);
  });

  it("aplica si el subtotal es mayor o igual al umbral", () => {
    const items: CartItem[] = [
      makeItem({
        quantity: 2,
        product: { id: 1, name: "A", price: 50, image: "", description: "" },
      }),
    ];
    const subtotal = 100;

    expect(strategy.isApplicable(items, subtotal)).toBe(true);
  });

  it("calcula 15% sobre el subtotal", () => {
    const items: CartItem[] = [
      makeItem({
        quantity: 3,
        product: { id: 1, name: "A", price: 50, image: "", description: "" },
      }),
    ];
    const subtotal = items[0].product.price * items[0].quantity; // 150

    const discount = strategy.calculate(items, subtotal);
    expect(discount).toBeCloseTo(
      subtotal * BUSINESS_RULES.ORDER_DISCOUNT.DISCOUNT_PERCENTAGE
    );
  });

  it("retorna 0 si el subtotal es menor al umbral", () => {
    const items: CartItem[] = [
      makeItem({
        quantity: 1,
        product: { id: 1, name: "A", price: 50, image: "", description: "" },
      }),
    ];
    const subtotal = 50;

    const discount = strategy.calculate(items, subtotal);
    expect(discount).toBe(0);
  });
});
