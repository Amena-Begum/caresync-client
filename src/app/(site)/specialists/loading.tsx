import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="wrap py-12 lg:py-16" role="status" aria-label="Loading specialists">
      <Skeleton className="h-14 w-96 max-w-full" />
      <Skeleton className="mt-10 h-44 w-full" />
      <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[30rem]" />
        ))}
      </div>
    </div>
  );
}
