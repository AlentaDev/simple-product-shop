import type { CartItem } from "@/shared/types";
import { BUSINESS_RULES } from "@/shared/constants/businessRules";

export function calculateBulkDiscount(items: CartItem[]): number {
  return items.reduce((totalDiscount, item) => {
    if (item.quantity >= BUSINESS_RULES.BULK_DISCOUNT.THRESHOLD) {
      const itemSubtotal = item.product.price * item.quantity;
      const discount =
        itemSubtotal * BUSINESS_RULES.BULK_DISCOUNT.DISCOUNT_PERCENTAGE;
      return totalDiscount + discount;
    }
    return totalDiscount;
  }, 0);
}
