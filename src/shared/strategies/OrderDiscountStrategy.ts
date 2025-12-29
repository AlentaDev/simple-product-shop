import type { CartItem } from "@/shared/types";
import { BUSINESS_RULES } from "@/shared/constants/businessRules";
import type { DiscountStrategy } from "./DiscountStrategy";

export class OrderDiscountStrategy implements DiscountStrategy {
  name = "Order Discount";
  description = `${BUSINESS_RULES.ORDER_DISCOUNT.PERCENTAGE_DISPLAY} off on orders over ${BUSINESS_RULES.ORDER_DISCOUNT.THRESHOLD_DISPLAY}`;

  isApplicable(_items: CartItem[], subtotal: number): boolean {
    return subtotal >= BUSINESS_RULES.ORDER_DISCOUNT.THRESHOLD;
  }

  calculate(_items: CartItem[], subtotal: number): number {
    if (subtotal < BUSINESS_RULES.ORDER_DISCOUNT.THRESHOLD) {
      return 0;
    }
    return subtotal * BUSINESS_RULES.ORDER_DISCOUNT.DISCOUNT_PERCENTAGE;
  }
}
