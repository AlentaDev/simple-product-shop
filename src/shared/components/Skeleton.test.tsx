import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Skeleton } from "./Skeleton";

describe("Skeleton", () => {
  it("renderiza con animación pulse y role status", () => {
    render(<Skeleton />);

    const skeleton = screen.getByRole("status");
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveClass("animate-pulse");
  });

  it("aplica la variante text", () => {
    render(<Skeleton variant="text" />);
    const skeleton = screen.getByRole("status");
    expect(skeleton).toHaveClass("skeleton-text");
  });

  it("aplica la variante rectangular", () => {
    render(<Skeleton variant="rectangular" />);
    const skeleton = screen.getByRole("status");
    expect(skeleton).toHaveClass("skeleton-rect");
  });

  it("aplica la variante circular con border-radius completo", () => {
    render(<Skeleton variant="circular" />);
    const skeleton = screen.getByRole("status");
    expect(skeleton).toHaveClass("skeleton-circle");
    expect(skeleton).toHaveClass("rounded-full");
  });

  it("acepta width y height custom", () => {
    render(<Skeleton width={120} height={24} />);
    const skeleton = screen.getByRole("status");
    expect(skeleton).toHaveStyle({ width: "120px", height: "24px" });
  });
});
