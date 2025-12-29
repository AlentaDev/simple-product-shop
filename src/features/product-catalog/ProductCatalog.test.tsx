import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProductCatalog } from "./ProductCatalog";

vi.mock("@/shared/data/products", () => ({
  products: [
    {
      id: 1,
      name: "Test Product 1",
      price: 29.99,
      image: "https://example.com/product1.jpg",
      description: "First test product",
    },
    {
      id: 2,
      name: "Test Product 2",
      price: 49.99,
      image: "https://example.com/product2.jpg",
      description: "Second test product",
    },
  ],
}));

describe("ProductCatalog", () => {
  it("should render the Products heading", () => {
    const mockOnAddToCart = vi.fn();
    render(<ProductCatalog onAddToCart={mockOnAddToCart} />);

    expect(
      screen.getByRole("heading", { name: /products/i })
    ).toBeInTheDocument();
  });

  it("should render a ProductCard for each product", () => {
    const mockOnAddToCart = vi.fn();
    render(<ProductCatalog onAddToCart={mockOnAddToCart} />);

    expect(screen.getByText("Test Product 1")).toBeInTheDocument();
    expect(screen.getByText("Test Product 2")).toBeInTheDocument();
  });

  it("should pass onAddToCart to each ProductCard", () => {
    const mockOnAddToCart = vi.fn();
    render(<ProductCatalog onAddToCart={mockOnAddToCart} />);

    const buttons = screen.getAllByRole("button", { name: /add to cart/i });
    expect(buttons).toHaveLength(2);
  });

  it("should render all product descriptions", () => {
    const mockOnAddToCart = vi.fn();
    render(<ProductCatalog onAddToCart={mockOnAddToCart} />);

    expect(screen.getByText("First test product")).toBeInTheDocument();
    expect(screen.getByText("Second test product")).toBeInTheDocument();
  });
});
