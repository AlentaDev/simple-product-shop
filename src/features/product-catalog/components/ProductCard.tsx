import { useState } from "react";
import type { Product } from "@/shared/types";
import { formatPrice } from "@/shared/utils";
import { UI_TEXT } from "@/shared/constants/ui";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

type ButtonState = "idle" | "loading" | "success" | "error";

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const formattedPrice = formatPrice(product.price);
  const [buttonState, setButtonState] = useState<ButtonState>("idle");

  const handleAddToCart = async () => {
    if (buttonState === "loading") return;

    setButtonState("loading");
    try {
      await onAddToCart(product);
      setButtonState("success");
    } catch {
      setButtonState("error");
    } finally {
      setTimeout(() => {
        setButtonState("idle");
      }, 2000);
    }
  };

  const getButtonContent = () => {
    switch (buttonState) {
      case "loading":
        return "Adding...";
      case "success":
        return UI_TEXT.ADDED;
      case "error":
        return "Failed";
      default:
        return UI_TEXT.ADD_TO_CART;
    }
  };

  const getButtonClass = () => {
    if (buttonState === "loading") {
      return "w-full bg-gray-400 text-white py-2 px-4 rounded cursor-wait";
    }
    if (buttonState === "success") {
      return "w-full bg-green-600 text-white py-2 px-4 rounded";
    }
    if (buttonState === "error") {
      return "w-full bg-red-600 text-white py-2 px-4 rounded";
    }
    return "w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition-colors";
  };

  return (
    <div
      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
      data-testid="product-card"
    >
      <img
        src={product.image}
        alt={product.name}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          {product.name}
        </h3>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {product.description}
        </p>
        <p className="text-xl font-bold text-blue-600 mb-4">{formattedPrice}</p>
        <button
          onClick={handleAddToCart}
          className={getButtonClass()}
          data-testid="add-to-cart"
          disabled={buttonState === "loading"}
        >
          {getButtonContent()}
        </button>
      </div>
    </div>
  );
}
