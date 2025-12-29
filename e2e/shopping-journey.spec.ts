import { test, expect } from "@playwright/test";
import { ProductCatalogPage } from "./pages/ProductCatalogPage";
import { ShoppingCartPage } from "./pages/ShoppingCartPage";

// Nombres de productos para evitar duplicaciones
const PRODUCTS = {
  WIRELESS_HEADPHONES: "Wireless Headphones",
  SMART_WATCH: "Smart Watch",
  LAPTOP_STAND: "Laptop Stand",
  MECHANICAL_KEYBOARD: "Mechanical Keyboard",
  USB_HUB: "USB-C Hub",
  WEBCAM: "4K Webcam",
};

test.describe("Shopping Journey E2E", () => {
  let catalogPage: ProductCatalogPage;
  let cartPage: ShoppingCartPage;

  test.beforeEach(async ({ page }) => {
    catalogPage = new ProductCatalogPage(page);
    cartPage = new ShoppingCartPage(page);

    // Navegar a la página
    await catalogPage.goto();

    // DESPUÉS de navegar, limpiar localStorage
    await page.evaluate(() => {
      localStorage.clear();
    });

    // Recargar para aplicar el localStorage limpio
    await page.reload();
  });

  test("1. El carrito está vacío inicialmente", async () => {
    // Esperar a que la página esté lista
    await catalogPage.heading.waitFor({ state: "visible" });

    // Verificar que el mensaje de vacío se muestra
    await expect(cartPage.emptyMessage).toBeVisible();

    // Verificar que no hay items en el carrito
    const cartItems = catalogPage.page.getByTestId("cart-item");
    await expect(cartItems).toHaveCount(0);
  });

  test("2. Agregar un producto lo muestra en el carrito", async () => {
    // Agregar producto al carrito
    await catalogPage.addToCart(PRODUCTS.WIRELESS_HEADPHONES);

    // Esperar a que el carrito se actualice y aparezca el item
    await expect(
      cartPage.getCartItem(PRODUCTS.WIRELESS_HEADPHONES)
    ).toBeVisible();

    // Verificar que el mensaje de vacío ya no está
    await expect(cartPage.emptyMessage).not.toBeVisible();

    // Verificar que la cantidad inicial es 1
    const quantitySpan = cartPage.getItemQuantity(PRODUCTS.WIRELESS_HEADPHONES);
    await expect(quantitySpan).toHaveText("1");
  });

  test("3. Agregar el mismo producto incrementa la cantidad", async () => {
    // Agregar producto dos veces
    await catalogPage.addToCart(PRODUCTS.WIRELESS_HEADPHONES);
    await catalogPage.addToCart(PRODUCTS.WIRELESS_HEADPHONES);

    // Verificar que la cantidad es 2
    const quantitySpan = cartPage.getItemQuantity(PRODUCTS.WIRELESS_HEADPHONES);
    await expect(quantitySpan).toHaveText("2");

    // Verificar que sigue habiendo solo 1 item en el carrito (pero con qty 2)
    const cartItems = cartPage.page.getByTestId("cart-item");
    await expect(cartItems).toHaveCount(1);
  });

  test("4. Los botones +/- modifican la cantidad correctamente", async () => {
    // Setup: agregar un producto
    await catalogPage.addToCart(PRODUCTS.SMART_WATCH);
    await expect(cartPage.getItemQuantity(PRODUCTS.SMART_WATCH)).toHaveText(
      "1"
    );

    // Incrementar a 2
    await cartPage.incrementQuantity(PRODUCTS.SMART_WATCH);
    await expect(cartPage.getItemQuantity(PRODUCTS.SMART_WATCH)).toHaveText(
      "2"
    );

    // Incrementar a 3
    await cartPage.incrementQuantity(PRODUCTS.SMART_WATCH);
    await expect(cartPage.getItemQuantity(PRODUCTS.SMART_WATCH)).toHaveText(
      "3"
    );

    // Decrementar a 2
    await cartPage.decrementQuantity(PRODUCTS.SMART_WATCH);
    await expect(cartPage.getItemQuantity(PRODUCTS.SMART_WATCH)).toHaveText(
      "2"
    );

    // Decrementar a 1
    await cartPage.decrementQuantity(PRODUCTS.SMART_WATCH);
    await expect(cartPage.getItemQuantity(PRODUCTS.SMART_WATCH)).toHaveText(
      "1"
    );
  });

  test("5. El botón remove elimina el item", async ({ page }) => {
    // Setup: agregar 2 productos diferentes
    await catalogPage.addToCart(PRODUCTS.WIRELESS_HEADPHONES);
    await catalogPage.addToCart(PRODUCTS.MECHANICAL_KEYBOARD);

    // Verificar que hay 2 items
    const cartItems = page.getByTestId("cart-item");
    await expect(cartItems).toHaveCount(2);

    // Remover producto
    await cartPage.removeItem(PRODUCTS.WIRELESS_HEADPHONES);

    // Verificar que queda solo 1 item (el Keyboard)
    await expect(cartItems).toHaveCount(1);
    await expect(
      cartPage.getCartItem(PRODUCTS.MECHANICAL_KEYBOARD)
    ).toBeVisible();
    await expect(
      cartPage.getCartItem(PRODUCTS.WIRELESS_HEADPHONES)
    ).not.toBeVisible();

    // Remover el último item
    await cartPage.removeItem(PRODUCTS.MECHANICAL_KEYBOARD);

    // Verificar que el carrito está vacío
    await expect(cartPage.emptyMessage).toBeVisible();
    await expect(cartItems).toHaveCount(0);
  });

  test("6. El descuento bulk aparece cuando hay 5+ items", async () => {
    // Setup: agregar 5x del mismo producto para activar bulk discount
    for (let i = 0; i < 5; i++) {
      await catalogPage.addToCart(PRODUCTS.USB_HUB); // $39.99 cada uno
    }

    // Esperar a que se actualice el carrito
    await expect(cartPage.getItemQuantity(PRODUCTS.USB_HUB)).toHaveText("5");

    // Verificar que aparece el descuento bulk
    const bulkDiscountText = catalogPage.page.locator('text="Bulk Discount"');
    await expect(bulkDiscountText).toBeVisible();

    // Verificar que el total es menor que el subtotal
    const subtotalText = await cartPage.subtotalValue.textContent();
    const totalText = await cartPage.totalValue.textContent();

    // Ambos valores deben ser strings de moneda (ej: "$199.95")
    expect(subtotalText).toBeTruthy();
    expect(totalText).toBeTruthy();

    // El total debe ser menor que el subtotal cuando hay descuento
    const subtotalNum = parseFloat(subtotalText!.replace(/[$,]/g, ""));
    const totalNum = parseFloat(totalText!.replace(/[$,]/g, ""));
    expect(totalNum).toBeLessThan(subtotalNum);
  });

  test("7. El carrito persiste después de refresh (localStorage)", async ({
    page,
  }) => {
    // Setup: agregar algunos productos
    await catalogPage.addToCart(PRODUCTS.WIRELESS_HEADPHONES);
    await catalogPage.addToCart(PRODUCTS.MECHANICAL_KEYBOARD);
    await catalogPage.addToCart(PRODUCTS.WIRELESS_HEADPHONES); // qty 2

    // Verificar estado actual
    const cartItemsBefore = page.getByTestId("cart-item");
    await expect(cartItemsBefore).toHaveCount(2);
    await expect(
      cartPage.getItemQuantity(PRODUCTS.WIRELESS_HEADPHONES)
    ).toHaveText("2");
    await expect(
      cartPage.getItemQuantity(PRODUCTS.MECHANICAL_KEYBOARD)
    ).toHaveText("1");

    // Obtener los valores del carrito antes del refresh
    const subtotalBefore = await cartPage.subtotalValue.textContent();
    const totalBefore = await cartPage.totalValue.textContent();

    // Recargar la página (NO limpiar localStorage esta vez)
    await page.reload();

    // Esperar a que el carrito se estabilice
    await expect(cartPage.heading).toBeVisible();

    // Verificar que los items persisten
    const cartItemsAfter = page.getByTestId("cart-item");
    await expect(cartItemsAfter).toHaveCount(2);

    // Verificar que las cantidades son las mismas
    await expect(
      cartPage.getItemQuantity(PRODUCTS.WIRELESS_HEADPHONES)
    ).toHaveText("2");
    await expect(
      cartPage.getItemQuantity(PRODUCTS.MECHANICAL_KEYBOARD)
    ).toHaveText("1");

    // Verificar que los valores del resumen son iguales
    const subtotalAfter = await cartPage.subtotalValue.textContent();
    const totalAfter = await cartPage.totalValue.textContent();

    expect(subtotalAfter).toBe(subtotalBefore);
    expect(totalAfter).toBe(totalBefore);
  });
});
