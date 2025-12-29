import { useCart } from "@/context/useCart";
import { CartItem } from "./components/CartItem";
import { CartSummary } from "./components/CartSummary";
import { UI_TEXT } from "@/shared/constants/ui";
import { formatPrice } from "@/shared/utils";

export function ShoppingCart() {
  const {
    items,
    itemCount,
    subtotal,
    total,
    discountBreakdown,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="sr-only" aria-live="polite">
        Cart updated. Items: {itemCount}. Total: {formatPrice(total)}.
      </div>

      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-3xl font-bold">Shopping Cart</h1>
        {itemCount > 0 && (
          <span
            className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold"
            aria-label={`Cart has ${itemCount} ${
              itemCount === 1 ? "item" : "items"
            }`}
            aria-live="polite"
          >
            {itemCount}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <div className="text-center py-12">
          <svg
            className="mx-auto h-24 w-24 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
            />
          </svg>
          <p className="mt-4 text-xl text-gray-600">{UI_TEXT.EMPTY_CART}</p>
        </div>
      ) : (
        <>
          <div className="space-y-4 mb-6">
            {items.map((item) => (
              <CartItem
                key={item.product.id}
                item={item}
                onUpdateQuantity={(newQuantity) =>
                  updateQuantity(item.product.id, newQuantity)
                }
                onRemove={() => removeItem(item.product.id)}
              />
            ))}
          </div>

          <CartSummary
            subtotal={subtotal}
            total={total}
            itemCount={itemCount}
            discountBreakdown={discountBreakdown}
          />
        </>
      )}
    </div>
  );
}
