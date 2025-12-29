import { describe, it, expect, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProductCard } from "./ProductCard";

const TEST_PRODUCT_NAME = "Test Product";

describe("ProductCard", () => {
  const mockProduct = {
    id: 1,
    name: TEST_PRODUCT_NAME,
    price: 29.99,
    image: "https://example.com/product.jpg",
    description: "This is a test product description",
  };

  it("should render the product name", () => {
    const mockOnAddToCart = vi.fn();
    render(<ProductCard product={mockProduct} onAddToCart={mockOnAddToCart} />);

    expect(screen.getByText(TEST_PRODUCT_NAME)).toBeInTheDocument();
  });

  it("should render the price formatted as $XX.XX", () => {
    const mockOnAddToCart = vi.fn();
    render(<ProductCard product={mockProduct} onAddToCart={mockOnAddToCart} />);

    expect(screen.getByText("$29.99")).toBeInTheDocument();
  });

  it('should render an "Add to Cart" button', () => {
    const mockOnAddToCart = vi.fn();
    render(<ProductCard product={mockProduct} onAddToCart={mockOnAddToCart} />);

    expect(
      screen.getByRole("button", { name: /add to cart/i })
    ).toBeInTheDocument();
  });

  it("should call onAddToCart when the button is clicked", async () => {
    const user = userEvent.setup();
    const mockOnAddToCart = vi.fn();
    render(<ProductCard product={mockProduct} onAddToCart={mockOnAddToCart} />);

    const button = screen.getByRole("button", { name: /add to cart/i });
    await user.click(button);

    expect(mockOnAddToCart).toHaveBeenCalledWith(mockProduct);
  });

  it("should render the product image", () => {
    const mockOnAddToCart = vi.fn();
    render(<ProductCard product={mockProduct} onAddToCart={mockOnAddToCart} />);

    const image = screen.getByAltText(TEST_PRODUCT_NAME);
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute("src", "https://example.com/product.jpg");
  });

  it("should show 'Added!' feedback when button is clicked", async () => {
    vi.useFakeTimers();
    const mockOnAddToCart = vi.fn().mockResolvedValueOnce(undefined);
    render(<ProductCard product={mockProduct} onAddToCart={mockOnAddToCart} />);

    const button = screen.getByRole("button", { name: /add to cart/i });

    act(() => {
      button.click();
    });

    expect(screen.getByRole("button", { name: /adding/i })).toBeInTheDocument();

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByRole("button", { name: /added!/i })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(
      screen.getByRole("button", { name: /add to cart/i })
    ).toBeInTheDocument();

    vi.useRealTimers();
  });

  it("should show error state when add fails and then return to idle", async () => {
    vi.useFakeTimers();
    const mockOnAddToCart = vi.fn().mockRejectedValueOnce(new Error("fail"));
    render(<ProductCard product={mockProduct} onAddToCart={mockOnAddToCart} />);

    const button = screen.getByRole("button", { name: /add to cart/i });

    act(() => {
      button.click();
    });

    expect(screen.getByRole("button", { name: /adding/i })).toBeInTheDocument();

    await act(async () => {
      await Promise.resolve().catch(() => {});
    });

    expect(screen.getByRole("button", { name: /failed/i })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(
      screen.getByRole("button", { name: /add to cart/i })
    ).toBeInTheDocument();

    vi.useRealTimers();
  });
});
