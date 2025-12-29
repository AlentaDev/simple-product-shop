import type { CartItem } from "@/shared/types";
import { BUSINESS_RULES } from "@/shared/constants/businessRules";
import type { DiscountStrategy } from "./DiscountStrategy";

export class BulkDiscountStrategy implements DiscountStrategy {
  name = "Bulk Discount";
  description = `${BUSINESS_RULES.BULK_DISCOUNT.PERCENTAGE_DISPLAY} off items with quantity ${BUSINESS_RULES.BULK_DISCOUNT.THRESHOLD} or more`;

  isApplicable(items: CartItem[]): boolean {
    return items.some(
      (item) => item.quantity >= BUSINESS_RULES.BULK_DISCOUNT.THRESHOLD
    );
  }

  calculate(items: CartItem[]): number {
    const discountableTotal = items.reduce((acc, item) => {
      if (item.quantity >= BUSINESS_RULES.BULK_DISCOUNT.THRESHOLD) {
        return acc + item.product.price * item.quantity;
      }
      return acc;
    }, 0);

    return discountableTotal * BUSINESS_RULES.BULK_DISCOUNT.DISCOUNT_PERCENTAGE;
  }
}
