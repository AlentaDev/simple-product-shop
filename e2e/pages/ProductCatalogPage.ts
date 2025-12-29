import { Page, Locator } from "@playwright/test";

/**
 * Page Object del catálogo de productos.
 * Requiere los siguientes data-testid en la UI:
 * - ProductCatalog: grid contenedor con data-testid="catalog-grid"
 * - ProductCard: contenedor del card con data-testid="product-card"
 * - Botón Add to Cart: data-testid="add-to-cart"
 */
export class ProductCatalogPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly grid: Locator;
  readonly productCards: Locator;

  constructor(page: Page) {
    this.page = page;
    // Heading del catálogo
    this.heading = page.getByRole("heading", { name: "Products" });
    // Grid principal del catálogo
    this.grid = page.getByTestId("catalog-grid");
    // Todos los cards de producto
    this.productCards = page.getByTestId("product-card");
  }

  async goto() {
    // Usa baseURL de Playwright config
    await this.page.goto("/");
  }

  /** Devuelve el locator del heading del producto por nombre */
  getProduct(name: string): Locator {
    return this.page.getByRole("heading", { name });
  }

  /** Devuelve el card del producto por nombre */
  getProductCard(name: string): Locator {
    return this.productCards.filter({
      has: this.page.getByRole("heading", { name }),
    });
  }

  /** Hace clic en "Add to Cart" para el producto indicado */
  async addToCart(productName: string) {
    const card = this.getProductCard(productName);
    const addButton = card.getByTestId("add-to-cart");
    await addButton.click();
  }
}
