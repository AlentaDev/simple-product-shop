import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCart } from "@/context/useCart";
import { CartProvider } from "@/context/CartContext";
import type { Product } from "@/shared/types";

const DISCOUNT_NAMES = {
  BULK: "Bulk Discount",
  ORDER: "Order Discount",
};

const mockProduct1: Product = {
  id: 1,
  name: "Wireless Headphones",
  price: 79.99,
  image: "test1.jpg",
  description: "Premium headphones",
};

const mockProduct2: Product = {
  id: 2,
  name: "Smartwatch",
  price: 199.99,
  image: "test2.jpg",
  description: "Advanced fitness tracker",
};

describe("CartContext", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("inicia con carrito vacío", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    expect(result.current.items).toEqual([]);
    expect(result.current.itemCount).toBe(0);
    expect(result.current.subtotal).toBe(0);
    expect(result.current.discount).toBe(0);
    expect(result.current.total).toBe(0);
    expect(result.current.discountBreakdown).toEqual([]);
  });

  it("addItem agrega producto nuevo con quantity 1", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addItem(mockProduct1);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0]?.product.id).toBe(1);
    expect(result.current.items[0]?.quantity).toBe(1);
  });

  it("addItem incrementa quantity si el producto ya existe", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addItem(mockProduct1);
      result.current.addItem(mockProduct1);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0]?.quantity).toBe(2);
  });

  it("updateQuantity cambia la cantidad de un item", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addItem(mockProduct1);
      result.current.updateQuantity(1, 5);
    });

    expect(result.current.items[0]?.quantity).toBe(5);
  });

  it("updateQuantity con 0 elimina el item", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addItem(mockProduct1);
      result.current.updateQuantity(1, 0);
    });

    expect(result.current.items).toHaveLength(0);
  });

  it("removeItem elimina un item del carrito", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addItem(mockProduct1);
      result.current.addItem(mockProduct2);
      result.current.removeItem(1);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0]?.product.id).toBe(2);
  });

  it("clearCart vacía todo el carrito", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addItem(mockProduct1);
      result.current.addItem(mockProduct2);
      result.current.clearCart();
    });

    expect(result.current.items).toHaveLength(0);
    expect(result.current.itemCount).toBe(0);
  });

  it("itemCount suma todas las cantidades", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addItem(mockProduct1);
      result.current.addItem(mockProduct1);
      result.current.addItem(mockProduct2);
    });

    expect(result.current.itemCount).toBe(3);
  });

  it("subtotal calcula correctamente (precio × cantidad de cada item)", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addItem(mockProduct1);
      result.current.addItem(mockProduct1);
      result.current.addItem(mockProduct2);
    });

    // (79.99 * 2) + (199.99 * 1) = 159.98 + 199.99 = 359.97
    const expectedSubtotal = 79.99 * 2 + 199.99 * 1;
    expect(result.current.subtotal).toBeCloseTo(expectedSubtotal, 2);
  });

  it("persiste el carrito en localStorage", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      result.current.addItem(mockProduct1);
      result.current.addItem(mockProduct1);
    });

    const savedCart = localStorage.getItem("cart");
    expect(savedCart).toBeDefined();

    const parsed = JSON.parse(savedCart!);
    expect(parsed).toHaveLength(1);
    expect(parsed[0]?.quantity).toBe(2);
  });

  it("carga el carrito desde localStorage al iniciar", () => {
    // Guardar un carrito en localStorage
    const savedCart = [
      {
        product: mockProduct1,
        quantity: 3,
      },
    ];
    localStorage.setItem("cart", JSON.stringify(savedCart));

    // Crear un nuevo hook que debe cargar desde localStorage
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0]?.quantity).toBe(3);
    expect(result.current.itemCount).toBe(3);
  });

  it("calcula bulk discount cuando hay items con 5+ unidades", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      // Agregar 5 unidades del mockProduct1 (79.99)
      for (let i = 0; i < 5; i++) {
        result.current.addItem(mockProduct1);
      }
    });

    const subtotal = 79.99 * 5; // 399.95
    expect(result.current.subtotal).toBeCloseTo(subtotal, 2);
    // Bulk discount: 10% de 399.95 = 39.995
    // Order discount también aplica (subtotal >= 100): 15% de (399.95 - 39.995) = 15% de 359.955 = 53.99325
    // Total discount: 39.995 + 53.99325 = 93.98825
    expect(result.current.discount).toBeCloseTo(93.98825, 2);
    // Total: 399.95 - 93.98825 = 305.96175
    expect(result.current.total).toBeCloseTo(305.96175, 2);
    expect(result.current.discountBreakdown).toHaveLength(2);
    expect(result.current.discountBreakdown[0]?.name).toBe(DISCOUNT_NAMES.BULK);
    expect(result.current.discountBreakdown[1]?.name).toBe(
      DISCOUNT_NAMES.ORDER
    );
  });

  it("calcula order discount cuando subtotal >= $100", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      // Agregar 2 unidades del mockProduct2 (199.99)
      result.current.addItem(mockProduct2);
      result.current.addItem(mockProduct2);
    });

    const subtotal = 199.99 * 2; // 399.98
    expect(result.current.subtotal).toBeCloseTo(subtotal, 2);
    // Order discount: 15% de 399.98 = 59.997
    expect(result.current.discount).toBeCloseTo(59.997, 2);
    // Total: 399.98 - 59.997 = 339.983
    expect(result.current.total).toBeCloseTo(339.983, 2);
    expect(result.current.discountBreakdown).toHaveLength(1);
    expect(result.current.discountBreakdown[0]?.name).toBe(
      DISCOUNT_NAMES.ORDER
    );
  });

  it("aplica ambos descuentos secuencialmente", () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    act(() => {
      // Agregar 5 unidades del mockProduct1 (79.99) y 1 del mockProduct2 (199.99)
      for (let i = 0; i < 5; i++) {
        result.current.addItem(mockProduct1);
      }
      result.current.addItem(mockProduct2);
    });

    const subtotal = 79.99 * 5 + 199.99; // 599.94
    expect(result.current.subtotal).toBeCloseTo(subtotal, 2);
    // 1. Bulk: 10% de (79.99 * 5) = 39.995
    // 2. Subtotal después de bulk: 599.94 - 39.995 = 559.945
    // 3. Order: 15% de 559.945 = 83.99175
    // Total discount: 39.995 + 83.99175 = 123.98675
    expect(result.current.discount).toBeCloseTo(123.98675, 2);
    expect(result.current.total).toBeCloseTo(475.95325, 2);
    expect(result.current.discountBreakdown).toHaveLength(2);
    expect(result.current.discountBreakdown[0]?.name).toBe(DISCOUNT_NAMES.BULK);
    expect(result.current.discountBreakdown[1]?.name).toBe(
      DISCOUNT_NAMES.ORDER
    );
  });
});
