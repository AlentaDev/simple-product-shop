import { describe, it, expect } from "vitest";
import type { CartItem } from "@/shared/types";
import { BUSINESS_RULES } from "@/shared/constants/businessRules";
import { BulkDiscountStrategy } from "./BulkDiscountStrategy";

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

describe("BulkDiscountStrategy", () => {
  const strategy = new BulkDiscountStrategy();

  it("tiene el nombre correcto", () => {
    expect(strategy.name).toBe("Bulk Discount");
  });

  it("no aplica si ningún item tiene 5+ unidades", () => {
    const items: CartItem[] = [makeItem({ quantity: 2 })];
    const subtotal = items[0].product.price * items[0].quantity;

    expect(strategy.isApplicable(items, subtotal)).toBe(false);
  });

  it("aplica si al menos un item tiene 5+ unidades", () => {
    const items: CartItem[] = [makeItem({ quantity: 5 })];
    const subtotal = items[0].product.price * items[0].quantity;

    expect(strategy.isApplicable(items, subtotal)).toBe(true);
  });

  it("calcula 10% sobre el subtotal de los items que califican", () => {
    const items: CartItem[] = [
      makeItem({
        quantity: 5,
        product: { id: 1, name: "A", price: 40, image: "", description: "" },
      }),
    ];
    const subtotal = items[0].product.price * items[0].quantity; // 40 * 5 = 200

    const discount = strategy.calculate(items, subtotal);
    expect(discount).toBeCloseTo(
      subtotal * BUSINESS_RULES.BULK_DISCOUNT.DISCOUNT_PERCENTAGE
    );
  });

  it("solo descuenta los items que califican cuando hay múltiples", () => {
    const items: CartItem[] = [
      makeItem({
        quantity: 5,
        product: { id: 1, name: "A", price: 40, image: "", description: "" },
      }),
      makeItem({
        quantity: 3,
        product: { id: 2, name: "B", price: 20, image: "", description: "" },
      }),
    ];
    const subtotal =
      items[0].product.price * items[0].quantity +
      items[1].product.price * items[1].quantity; // 200 + 60 = 260

    const discount = strategy.calculate(items, subtotal);
    // Solo el primer item califica: 200 * 10% = 20
    expect(discount).toBeCloseTo(20);
  });
});
