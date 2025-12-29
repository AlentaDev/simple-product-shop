import type { CSSProperties } from "react";

export type SkeletonVariant = "text" | "rectangular" | "circular";

export interface SkeletonProps {
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number | string;
}

export function Skeleton({ variant = "text", width, height }: SkeletonProps) {
  let variantClass = "skeleton-text";
  if (variant === "rectangular") {
    variantClass = "skeleton-rect";
  }
  if (variant === "circular") {
    variantClass = "skeleton-circle rounded-full";
  }

  const style: CSSProperties = {};
  if (width !== undefined) {
    style.width = typeof width === "number" ? `${width}px` : width;
  }
  if (height !== undefined) {
    style.height = typeof height === "number" ? `${height}px` : height;
  }

  return (
    <div
      role="status"
      className={`animate-pulse bg-gray-200 ${variantClass}`}
      style={style}
    />
  );
}
