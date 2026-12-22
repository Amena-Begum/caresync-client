import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="wrap grid gap-10 py-10 lg:grid-cols-[1fr_27rem] lg:gap-14 lg:py-14" role="status" aria-label="Loading specialist">
      <div className="grid gap-6 self-start sm:grid-cols-[15rem_1fr] sm:gap-8">
        <Skeleton className="aspect-[4/5] w-60 max-w-full" />
        <div className="space-y-4">
          <Skeleton className="h-14 w-4/5" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-6 w-2/3" />
        </div>
        <Skeleton className="h-40 sm:col-span-2" />
      </div>
      <Skeleton className="h-[27rem]" />
    </div>
  );
}
