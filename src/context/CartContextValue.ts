import { createContext } from "react";
import type { CartItem, Product } from "@/shared/types";
import type { DiscountBreakdownItem } from "@/shared/strategies/DiscountCalculator";

export interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  total: number;
  discountBreakdown: DiscountBreakdownItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}

// Solo createContext + tipos, NO componentes
export const CartContext = createContext<CartContextType | undefined>(
  undefined
);
