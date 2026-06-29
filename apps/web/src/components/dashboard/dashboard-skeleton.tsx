import { Skeleton } from "@/components/ui/skeleton";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

// Reusable skeleton screen for dashboard loading states.
export function DashboardSkeleton() {
  return (
    <DashboardShell header={<DashboardHeader />}>
      <Skeleton className="h-12 w-full rounded-xl" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-28 w-full rounded-xl" />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-96 w-full rounded-xl lg:col-span-8" />
        <Skeleton className="h-96 w-full rounded-xl lg:col-span-4" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-72 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    </DashboardShell>
  );
}
