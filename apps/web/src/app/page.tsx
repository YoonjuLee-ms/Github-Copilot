"use client";

import {
  DashboardErrorState,
  DashboardHeader,
  DashboardShell,
  DashboardSkeleton,
  KpiGrid,
  NewsSignalsCard,
  NextActionsCard,
  OpportunitiesCard,
  RoleRestrictedCard,
  TalkingPointsCard,
} from "@/components/dashboard";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { canViewNextActions, resolveClientUserRole } from "@/lib/auth";

// Dashboard route composed from reusable presentation components.
export default function Home() {
  const { data, isLoading, error, reload } = useDashboardData();
  const role = resolveClientUserRole();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <DashboardErrorState
        message={error ?? "Dashboard data is unavailable right now."}
        onRetry={() => {
          void reload();
        }}
      />
    );
  }

  return (
    <DashboardShell header={<DashboardHeader />}>
      <KpiGrid items={data.kpis} />

      <section className="grid gap-6 lg:grid-cols-12">
        <OpportunitiesCard items={data.opportunities} />
        <NewsSignalsCard items={data.activities} />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <TalkingPointsCard items={data.talkingPoints} />
        {canViewNextActions(role) ? (
          <NextActionsCard items={data.nextActions} />
        ) : (
          <RoleRestrictedCard
            title="Next Actions"
            description="Visible for ATS and Account Executive roles."
          />
        )}
      </section>
    </DashboardShell>
  );
}
