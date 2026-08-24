import { Skeleton } from "@/components/ui/skeleton";

export function ProductCardSkeleton() {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-3 shadow-soft">
      <Skeleton className="aspect-square w-full" />
      <div className="space-y-2 px-1 pb-1">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-5 w-2/3" />
      </div>
    </div>
  );
}
