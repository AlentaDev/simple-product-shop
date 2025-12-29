import { Page, Locator } from "@playwright/test";

/**
 * Page Object del carrito de compras.
 * Requiere los siguientes data-testid en la UI:
 * - CartSummary contenedor: data-testid="cart-summary"
 * - Subtotal value: data-testid="subtotal-value"
 * - Total value: data-testid="total-value"
 */
export class ShoppingCartPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly emptyMessage: Locator;
  readonly checkoutButton: Locator;
  readonly cartSummary: Locator;
  readonly subtotalValue: Locator;
  readonly totalValue: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Shopping Cart" });
    this.emptyMessage = page.getByText("Your cart is empty");
    this.checkoutButton = page.getByRole("button", { name: /checkout/i });
    this.cartSummary = page.getByTestId("cart-summary");
    this.subtotalValue = page.getByTestId("subtotal-value");
    this.totalValue = page.getByTestId("total-value");
  }

  /** Obtiene el contenedor del item del carrito por nombre de producto */
  getCartItem(productName: string): Locator {
    const heading = this.page.getByRole("heading", { name: productName });
    // El contenedor del item es el ancestro con paddings/borers
    return heading.locator('xpath=ancestor::div[contains(@class,"py-4")]');
  }

  /** Incrementa la cantidad del item */
  async incrementQuantity(productName: string) {
    const item = this.getCartItem(productName);
    await item.getByRole("button", { name: /increase quantity/i }).click();
  }

  /** Decrementa la cantidad del item */
  async decrementQuantity(productName: string) {
    const item = this.getCartItem(productName);
    await item.getByRole("button", { name: /decrease quantity/i }).click();
  }

  /** Elimina el item del carrito */
  async removeItem(productName: string) {
    const item = this.getCartItem(productName);
    await item.getByRole("button", { name: /remove item/i }).click();
  }

  /** Obtiene la cantidad actual mostrada para el item */
  getItemQuantity(productName: string): Locator {
    const item = this.getCartItem(productName);
    return item.locator('span[aria-live="polite"]');
  }
}
