/**
 * Reglas de negocio del e-commerce
 * Estas constantes definen los umbrales y porcentajes para descuentos y límites de cantidad
 */

export const BUSINESS_RULES = {
  // Descuento por cantidad (Bulk Discount)
  BULK_DISCOUNT: {
    THRESHOLD: 5, // Cantidad mínima para activar descuento
    DISCOUNT_PERCENTAGE: 0.1, // 10% de descuento
    PERCENTAGE_DISPLAY: "10%", // Para mostrar en UI
  },

  // Descuento por orden (Order Discount)
  ORDER_DISCOUNT: {
    THRESHOLD: 100, // Subtotal mínimo en USD para activar descuento
    DISCOUNT_PERCENTAGE: 0.15, // 15% de descuento
    PERCENTAGE_DISPLAY: "15%", // Para mostrar en UI
    THRESHOLD_DISPLAY: "$100", // Para mostrar en UI
  },

  // Límites de cantidad por producto
  QUANTITY_LIMITS: {
    MIN: 1,
    MAX: 99,
  },
} as const;
