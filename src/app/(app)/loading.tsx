import { Skeleton } from "@/components/app/skeleton";

export default function Loading() {
  return (
    <div className="grid gap-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-5 w-64" />
      <Skeleton className="mt-2 h-56 rounded-[30px]" />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-36 rounded-[26px]" />
        <Skeleton className="h-36 rounded-[26px]" />
      </div>
      <Skeleton className="h-40 rounded-[26px]" />
    </div>
  );
}
