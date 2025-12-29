import { useState } from "react";
import { ProductCatalog } from "./features/product-catalog/ProductCatalog";
import { ShoppingCart } from "./features/shopping-cart/ShoppingCart";
import { LoginDemo } from "./features/auth/LoginDemo";
import { useCart } from "./context/useCart";
import { useToast } from "./context/useToast";
import "./App.css";

function AppContent() {
  const { addItem, itemCount } = useCart();
  const [showLogin, setShowLogin] = useState(false);
  const { showToast } = useToast();

  const handleAddToCart = async (product: Parameters<typeof addItem>[0]) => {
    // Simular delay para mostrar estado de loading
    await new Promise((resolve) => setTimeout(resolve, 500));
    addItem(product);
    showToast(`${product.name} added to cart`, "success");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              Simple Product Shop
            </h1>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Toggle login demo"
                onClick={() => setShowLogin((v) => !v)}
                className="border rounded px-3 py-1 text-sm text-gray-700 hover:bg-gray-100"
                title={showLogin ? "Hide Login" : "Show Login"}
              >
                Login Demo
              </button>
              {import.meta.env.DEV && (
                <button
                  type="button"
                  onClick={() => {
                    throw new Error("Test error from React");
                  }}
                  className="bg-red-500 text-white px-2 py-1 text-sm rounded"
                >
                  Test Error
                </button>
              )}
              <svg
                className="w-6 h-6 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
              {itemCount > 0 && (
                <span
                  className="bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-bold"
                  aria-label={`Cart has ${itemCount} ${
                    itemCount === 1 ? "item" : "items"
                  }`}
                  aria-live="polite"
                >
                  {itemCount}
                </span>
              )}
            </div>
          </div>
        </div>
        {showLogin && (
          <div className="border-t bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-4">
              <LoginDemo />
            </div>
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Catálogo de productos - ocupa 2 columnas en desktop */}
          <div className="lg:col-span-2">
            <ProductCatalog onAddToCart={handleAddToCart} />
          </div>

          {/* Carrito - ocupa 1 columna en desktop, sticky */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ShoppingCart />
          </div>
        </div>
      </main>
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;
