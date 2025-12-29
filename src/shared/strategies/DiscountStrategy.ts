import type { CartItem } from "@/shared/types";

/**
 * Contract for all discount strategies in the system.
 * Strategies are pure (no side effects) and reusable across cart, checkout, reports, etc.
 */
export interface DiscountStrategy {
  /** Nombre del descuento para mostrar al usuario */
  name: string;
  /** Descripción corta del descuento */
  description: string;
  /** Determina si el descuento aplica dado el carrito y el subtotal actual */
  isApplicable: (items: CartItem[], subtotal: number) => boolean;
  /** Calcula el monto en USD que se descuenta (no negativo) */
  calculate: (items: CartItem[], subtotal: number) => number;
}
