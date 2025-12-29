import { useReducer, useRef, useEffect, type ReactNode } from "react";
import * as Sentry from "@sentry/react";
import type { CartItem, Product } from "@/shared/types";
import { BUSINESS_RULES } from "@/shared/constants/businessRules";
import { DiscountCalculator } from "@/shared/strategies/DiscountCalculator";
import { BulkDiscountStrategy } from "@/shared/strategies/BulkDiscountStrategy";
import { OrderDiscountStrategy } from "@/shared/strategies/OrderDiscountStrategy";
import { CartContext, type CartContextType } from "./CartContextValue";

type CartAction =
  | { type: "ADD_ITEM"; product: Product }
  | { type: "REMOVE_ITEM"; productId: number }
  | { type: "UPDATE_QUANTITY"; productId: number; quantity: number }
  | { type: "CLEAR_CART" }
  | { type: "HYDRATE_FROM_STORAGE"; items: CartItem[] };

const initialState: CartItem[] = [];

function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingItem = state.find(
        (item) => item.product.id === action.product.id
      );

      if (existingItem) {
        return state.map((item) =>
          item.product.id === action.product.id
            ? {
                ...item,
                quantity: item.quantity + BUSINESS_RULES.QUANTITY_LIMITS.MIN,
              }
            : item
        );
      }

      return [
        ...state,
        {
          product: action.product,
          quantity: BUSINESS_RULES.QUANTITY_LIMITS.MIN,
        },
      ];
    }

    case "REMOVE_ITEM": {
      return state.filter((item) => item.product.id !== action.productId);
    }

    case "UPDATE_QUANTITY": {
      if (action.quantity === BUSINESS_RULES.QUANTITY_LIMITS.MIN - 1) {
        return state.filter((item) => item.product.id !== action.productId);
      }

      return state.map((item) =>
        item.product.id === action.productId
          ? { ...item, quantity: action.quantity }
          : item
      );
    }

    case "CLEAR_CART": {
      return [];
    }

    case "HYDRATE_FROM_STORAGE": {
      return action.items;
    }

    default:
      return state;
  }
}

function lazyInitializer(): CartItem[] {
  try {
    const saved = localStorage.getItem("cart");
    return saved ? JSON.parse(saved) : initialState;
  } catch {
    return initialState;
  }
}

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, dispatch] = useReducer(
    cartReducer,
    initialState,
    lazyInitializer
  );
  const isInitialMount = useRef(true);

  // Persistir en localStorage después de cambios (pero no en el primer render)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  // Calcular itemCount (suma de todas las cantidades)
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  // Calcular subtotal (suma de precio × cantidad)
  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  // Calcular descuentos usando DiscountCalculator
  const discountCalculator = new DiscountCalculator([
    new BulkDiscountStrategy(),
    new OrderDiscountStrategy(),
  ]);
  const discount = discountCalculator.calculate(items, subtotal);
  const total = subtotal - discount;
  const discountBreakdown = discountCalculator.getBreakdown(items, subtotal);

  const value: CartContextType = {
    items,
    itemCount,
    subtotal,
    discount,
    total,
    discountBreakdown,
    addItem: (product: Product) => {
      Sentry.addBreadcrumb({
        category: "cart",
        message: `Added ${product.name} to cart`,
        level: "info",
        data: { productId: product.id, productName: product.name },
      });
      dispatch({ type: "ADD_ITEM", product });
    },
    removeItem: (productId: number) => {
      Sentry.addBreadcrumb({
        category: "cart",
        message: `Removed item ${productId} from cart`,
        level: "info",
      });
      dispatch({ type: "REMOVE_ITEM", productId });
    },
    updateQuantity: (productId: number, quantity: number) => {
      dispatch({ type: "UPDATE_QUANTITY", productId, quantity });
    },
    clearCart: () => {
      Sentry.addBreadcrumb({
        category: "cart",
        message: "Cleared cart",
        level: "info",
      });
      dispatch({ type: "CLEAR_CART" });
    },
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
