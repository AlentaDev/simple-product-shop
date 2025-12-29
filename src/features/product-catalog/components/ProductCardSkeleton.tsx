import { Skeleton } from "@/shared/components/Skeleton";

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <Skeleton variant="rectangular" width="100%" height={192} />
      <div className="p-4 space-y-3">
        <Skeleton variant="text" width="70%" height={20} />
        <div className="space-y-2">
          <Skeleton variant="text" width="100%" height={14} />
          <Skeleton variant="text" width="90%" height={14} />
        </div>
        <Skeleton variant="text" width="40%" height={24} />
        <Skeleton variant="rectangular" width="100%" height={40} />
      </div>
    </div>
  );
}
