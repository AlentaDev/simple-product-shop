import type { Product } from "@/shared/types";
import { products } from "@/shared/data/products";
import { ProductCard } from "./components/ProductCard";

interface ProductCatalogProps {
  onAddToCart: (product: Product) => void;
}

export function ProductCatalog({ onAddToCart }: ProductCatalogProps) {
  return (
    <section className="w-full">
      <h2 className="text-3xl font-bold mb-8">Products</h2>
      <div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        data-testid="catalog-grid"
      >
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </section>
  );
}
