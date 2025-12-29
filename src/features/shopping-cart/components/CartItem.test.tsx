import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { CartItem as CartItemType } from "@/shared/types";
import { formatPrice } from "@/shared/utils";
import { CartItem } from "./CartItem";
import { ToastProvider } from "@/context/ToastContext";

const makeItem = (overrides?: Partial<CartItemType>): CartItemType => ({
  product: {
    id: 1,
    name: "Wireless Headphones",
    price: 79.99,
    image: "test.jpg",
    description: "Premium wireless headphones",
  },
  quantity: 2,
  ...overrides,
});

const renderWithToastProvider = (component: React.ReactElement) => {
  return render(<ToastProvider>{component}</ToastProvider>);
};

describe("CartItem", () => {
  it("renderiza nombre y precio unitario", () => {
    const item = makeItem();
    renderWithToastProvider(
      <CartItem item={item} onUpdateQuantity={vi.fn()} onRemove={vi.fn()} />
    );

    expect(screen.getByText(item.product.name)).toBeInTheDocument();
    expect(
      screen.getByText(formatPrice(item.product.price))
    ).toBeInTheDocument();
  });

  it("renderiza la cantidad actual", () => {
    const item = makeItem({ quantity: 3 });
    renderWithToastProvider(
      <CartItem item={item} onUpdateQuantity={vi.fn()} onRemove={vi.fn()} />
    );

    expect(screen.getByText(String(item.quantity))).toBeInTheDocument();
  });

  it("renderiza el subtotal calculado (precio × cantidad)", () => {
    const item = makeItem({ quantity: 2 });
    renderWithToastProvider(
      <CartItem item={item} onUpdateQuantity={vi.fn()} onRemove={vi.fn()} />
    );

    const subtotal = item.product.price * item.quantity;
    expect(screen.getByText(formatPrice(subtotal))).toBeInTheDocument();
  });

  it("click en + llama onUpdateQuantity con cantidad incrementada", async () => {
    const user = userEvent.setup();
    const item = makeItem({ quantity: 2 });
    const onUpdateQuantity = vi.fn();

    renderWithToastProvider(
      <CartItem
        item={item}
        onUpdateQuantity={onUpdateQuantity}
        onRemove={vi.fn()}
      />
    );

    const incButton = screen.getByRole("button", {
      name: /increase quantity/i,
    });
    await user.click(incButton);

    expect(onUpdateQuantity).toHaveBeenCalledWith(item.quantity + 1);
  });

  it("click en - llama onUpdateQuantity con cantidad decrementada", async () => {
    const user = userEvent.setup();
    const item = makeItem({ quantity: 3 });
    const onUpdateQuantity = vi.fn();

    renderWithToastProvider(
      <CartItem
        item={item}
        onUpdateQuantity={onUpdateQuantity}
        onRemove={vi.fn()}
      />
    );

    const decButton = screen.getByRole("button", {
      name: /decrease quantity/i,
    });
    await user.click(decButton);

    expect(onUpdateQuantity).toHaveBeenCalledWith(item.quantity - 1);
  });

  it("el botón - está deshabilitado cuando quantity es 1", () => {
    const item = makeItem({ quantity: 1 });
    renderWithToastProvider(
      <CartItem item={item} onUpdateQuantity={vi.fn()} onRemove={vi.fn()} />
    );

    const decButton = screen.getByRole("button", {
      name: /decrease quantity/i,
    });
    expect(decButton).toBeDisabled();
  });

  it("click en remove llama onRemove", async () => {
    const user = userEvent.setup();
    const item = makeItem();
    const onRemove = vi.fn();

    renderWithToastProvider(
      <CartItem item={item} onUpdateQuantity={vi.fn()} onRemove={onRemove} />
    );

    const removeButton = screen.getByRole("button", { name: /remove item/i });
    await user.click(removeButton);

    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
