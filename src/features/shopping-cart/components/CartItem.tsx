import type { CartItem as CartItemType } from "@/shared/types";
import { formatPrice } from "@/shared/utils";
import { BUSINESS_RULES } from "@/shared/constants/businessRules";
import { UI_TEXT } from "@/shared/constants/ui";
import { useToast } from "@/context/useToast";

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (newQuantity: number) => void;
  onRemove: () => void;
}

export function CartItem({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  const { product, quantity } = item;
  const { showToast } = useToast();
  const subtotal = product.price * quantity;
  const canDecrement = quantity > BUSINESS_RULES.QUANTITY_LIMITS.MIN;

  const handleIncrease = () => onUpdateQuantity(quantity + 1);
  const handleDecrease = () => {
    if (canDecrement) onUpdateQuantity(quantity - 1);
  };

  const handleRemove = () => {
    showToast(`${product.name} removed from cart`, "error");
    onRemove();
  };

  return (
    <div
      className="flex items-center gap-4 py-4 border-b"
      data-testid="cart-item"
    >
      {/* Imagen a la izquierda */}
      <img
        src={product.image}
        alt={product.name}
        className="w-16 h-16 rounded object-cover"
      />

      {/* Info del producto en el centro */}
      <div className="flex-1">
        <h3 className="text-sm font-medium text-gray-900">{product.name}</h3>
        <p className="text-gray-500 text-sm">{formatPrice(product.price)}</p>
      </div>

      {/* Controles de cantidad a la derecha */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Decrease quantity of ${product.name}`}
          onClick={handleDecrease}
          disabled={!canDecrement}
          className="w-8 h-8 rounded border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          -
        </button>
        <span className="min-w-6 text-center text-sm" aria-live="polite">
          {quantity}
        </span>
        <button
          type="button"
          aria-label={`Increase quantity of ${product.name}`}
          onClick={handleIncrease}
          className="w-8 h-8 rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          +
        </button>
      </div>

      {/* Subtotal y eliminar */}
      <div className="text-right w-28">
        <p className="text-sm font-semibold">{formatPrice(subtotal)}</p>
        <button
          type="button"
          aria-label={`Remove item ${product.name} from cart`}
          onClick={handleRemove}
          className="text-red-600 hover:text-red-700 text-xs mt-2"
        >
          {UI_TEXT.REMOVE}
        </button>
      </div>
    </div>
  );
}
