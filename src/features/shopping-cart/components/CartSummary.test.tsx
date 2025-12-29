import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { formatPrice } from "@/shared/utils";
import { CartSummary } from "./CartSummary";

describe("CartSummary", () => {
  it("renderiza subtotal formateado", () => {
    const props = {
      subtotal: 75.5,
      discount: 5,
      total: 70.5,
      itemCount: 3,
      discountBreakdown: [],
    };
    render(<CartSummary {...props} />);
    expect(screen.getByText(formatPrice(props.subtotal))).toBeInTheDocument();
  });

  it("renderiza descuento cuando es > 0 (con signo negativo)", () => {
    const props = {
      subtotal: 120,
      discount: 10,
      total: 110,
      itemCount: 4,
      discountBreakdown: [{ name: "Test Discount", amount: 10 }],
    };
    render(<CartSummary {...props} />);
    expect(
      screen.getByText(`-${formatPrice(props.discount)}`)
    ).toBeInTheDocument();
  });

  it("NO renderiza descuento cuando es 0", () => {
    const props = {
      subtotal: 80,
      discount: 0,
      total: 80,
      itemCount: 2,
      discountBreakdown: [],
    };
    render(<CartSummary {...props} />);
    expect(screen.queryByText(`-${formatPrice(0)}`)).not.toBeInTheDocument();
  });

  it("renderiza total formateado", () => {
    const props = {
      subtotal: 120,
      discount: 10,
      total: 110,
      itemCount: 4,
      discountBreakdown: [],
    };
    render(<CartSummary {...props} />);
    expect(screen.getByText(formatPrice(props.total))).toBeInTheDocument();
  });

  it("muestra mensaje promo cuando subtotal < 100", () => {
    const props = {
      subtotal: 80,
      discount: 0,
      total: 80,
      itemCount: 2,
      discountBreakdown: [],
    };
    render(<CartSummary {...props} />);
    const missing = 100 - props.subtotal;
    expect(
      screen.getByText(`Add ${formatPrice(missing)} more for 15% off!`)
    ).toBeInTheDocument();
  });

  it("NO muestra mensaje promo cuando subtotal >= 100", () => {
    const props = {
      subtotal: 100,
      discount: 0,
      total: 100,
      itemCount: 2,
      discountBreakdown: [],
    };
    render(<CartSummary {...props} />);
    expect(
      screen.queryByText(/Add \$.* more for 15% off!/i)
    ).not.toBeInTheDocument();
  });

  it("renderiza botón checkout", () => {
    const props = {
      subtotal: 120,
      discount: 10,
      total: 110,
      itemCount: 4,
      discountBreakdown: [],
    };
    render(<CartSummary {...props} />);
    expect(
      screen.getByRole("button", { name: /checkout/i })
    ).toBeInTheDocument();
  });

  it("muestra breakdown de múltiples descuentos", () => {
    const props = {
      subtotal: 150,
      discount: 25,
      total: 125,
      itemCount: 5,
      discountBreakdown: [
        { name: "Bulk Discount", amount: 10 },
        { name: "Order Discount", amount: 15 },
      ],
    };
    render(<CartSummary {...props} />);
    expect(screen.getByText("Bulk Discount")).toBeInTheDocument();
    expect(screen.getByText("Order Discount")).toBeInTheDocument();
    expect(screen.getByText(`-${formatPrice(10)}`)).toBeInTheDocument();
    expect(screen.getByText(`-${formatPrice(15)}`)).toBeInTheDocument();
  });
});
