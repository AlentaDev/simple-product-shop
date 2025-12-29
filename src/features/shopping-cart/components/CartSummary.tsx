import { formatPrice } from "@/shared/utils";
import { BUSINESS_RULES } from "@/shared/constants/businessRules";
import { UI_TEXT } from "@/shared/constants/ui";
import type { DiscountBreakdownItem } from "@/shared/strategies/DiscountCalculator";

interface CartSummaryProps {
  subtotal: number;
  total: number;
  itemCount: number;
  discountBreakdown: DiscountBreakdownItem[];
}

export function CartSummary({
  subtotal,
  total,
  itemCount,
  discountBreakdown,
}: CartSummaryProps) {
  const orderThreshold = BUSINESS_RULES.ORDER_DISCOUNT.THRESHOLD;
  const amountNeeded = orderThreshold - subtotal;
  const showPromo = subtotal < orderThreshold;

  return (
    <div
      className="bg-gray-50 rounded-lg p-6 space-y-4"
      data-testid="cart-summary"
    >
      {/* Subtotal */}
      <div className="flex justify-between items-center border-b pb-3">
        <span className="text-gray-600">{UI_TEXT.SUBTOTAL}</span>
        <span className="font-medium" data-testid="subtotal-value">
          {formatPrice(subtotal)}
        </span>
      </div>

      {/* Breakdown de descuentos (si hay) */}
      {discountBreakdown.length > 0 && (
        <div className="space-y-2">
          {discountBreakdown.map((item, index) => (
            <div
              key={index}
              className="flex justify-between items-center border-b pb-2"
            >
              <span className="text-green-600 text-sm">{item.name}</span>
              <span className="text-green-600 font-medium text-sm">
                -{formatPrice(item.amount)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Total */}
      <div className="flex justify-between items-center pt-3">
        <span className="text-lg font-bold text-gray-900">{UI_TEXT.TOTAL}</span>
        <span
          className="text-2xl font-bold text-gray-900"
          data-testid="total-value"
        >
          {formatPrice(total)}
        </span>
      </div>

      {/* Mensaje promocional */}
      {showPromo && (
        <div className="bg-blue-50 border border-blue-200 rounded p-3">
          <p className="text-blue-700 text-sm font-medium">
            Add {formatPrice(amountNeeded)} more for{" "}
            {BUSINESS_RULES.ORDER_DISCOUNT.PERCENTAGE_DISPLAY} off!
          </p>
        </div>
      )}

      {/* Botón Checkout */}
      <button
        type="button"
        className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition-colors"
      >
        {UI_TEXT.CHECKOUT}
      </button>

      {/* Item count (info adicional) */}
      <p className="text-xs text-gray-500 text-center">
        {itemCount} {itemCount === 1 ? UI_TEXT.ITEM : UI_TEXT.ITEMS}{" "}
        {UI_TEXT.IN_CART}
      </p>
    </div>
  );
}
