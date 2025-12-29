import { test, expect } from "@playwright/test";
import { ProductCatalogPage } from "./pages/ProductCatalogPage";
import { ShoppingCartPage } from "./pages/ShoppingCartPage";

/**
 * Visual Regression Tests - Basic Screenshots
 *
 * Threshold: 5% acceptable difference
 *
 * Snapshots are stored in:
 * e2e/visual.spec.ts-snapshots/
 *
 * On first run, snapshots are created.
 * On subsequent runs, images are compared with 5% tolerance.
 * If differences exceed threshold, test fails and shows diffs in report.
 */

test.describe("Visual Regression - Screenshots", () => {
  let catalogPage: ProductCatalogPage;
  let cartPage: ShoppingCartPage;

  test.beforeEach(async ({ page }) => {
    catalogPage = new ProductCatalogPage(page);
    cartPage = new ShoppingCartPage(page);

    await catalogPage.goto();
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.reload();
  });

  test("Homepage with product catalog - visual snapshot", async ({ page }) => {
    // Esperar a que el catálogo esté completamente cargado
    await catalogPage.heading.waitFor({ state: "visible" });
    await expect(catalogPage.productCards).toHaveCount(6);

    // Screenshot de toda la página con threshold del 5%
    await expect(page).toHaveScreenshot("homepage-catalog.png", {
      maxDiffPixels: 10000,
      threshold: 0.05, // 5% diferencia permitida
    });
  });

  test("Shopping cart with items - visual snapshot", async ({ page }) => {
    // Setup: agregar variedad de productos
    await catalogPage.addToCart("Wireless Headphones");
    await catalogPage.addToCart("Smart Watch");
    await catalogPage.addToCart("Mechanical Keyboard");
    await catalogPage.addToCart("Wireless Headphones"); // Duplicado para qty=2

    // Esperar a que se estabilice el carrito
    const cartItems = page.getByTestId("cart-item");
    await expect(cartItems).toHaveCount(3);

    // Esperar a que los valores se calculen
    await cartPage.subtotalValue.waitFor({ state: "visible" });

    // Screenshot con threshold del 5%
    await expect(page).toHaveScreenshot("cart-with-items.png", {
      maxDiffPixels: 10000,
      threshold: 0.05, // 5% diferencia permitida
    });
  });

  test("Shopping cart with bulk discount activated - visual snapshot", async ({
    page,
  }) => {
    // Setup: agregar 5+ items para activar bulk discount
    for (let i = 0; i < 5; i++) {
      await catalogPage.addToCart("USB-C Hub");
    }

    // Esperar a que se estabilice
    await expect(cartPage.getItemQuantity("USB-C Hub")).toHaveText("5");

    // Verificar que el descuento está visible
    const discountText = page.locator('text="Bulk Discount"');
    await expect(discountText).toBeVisible();

    // Screenshot con descuento activado (threshold 5%)
    await expect(page).toHaveScreenshot("cart-with-bulk-discount.png", {
      maxDiffPixels: 10000,
      threshold: 0.05, // 5% diferencia permitida
    });
  });

  test("Empty cart state - visual snapshot", async ({ page }) => {
    // La página comienza vacía
    await catalogPage.heading.waitFor({ state: "visible" });

    // Verificar mensaje de vacío
    await expect(cartPage.emptyMessage).toBeVisible();

    // Screenshot con carrito vacío
    await expect(page).toHaveScreenshot("empty-cart.png", {
      maxDiffPixels: 10000,
      threshold: 0.05, // 5% diferencia permitida
    });
  });
});
