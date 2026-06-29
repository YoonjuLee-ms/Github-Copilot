import type { LucideIcon } from "lucide-react";

// KPI card model rendered in the executive summary row.
export type DashboardKpi = {
  label: string;
  value: string;
  delta: string;
  iconKey: "target" | "sparkles" | "calendar" | "newspaper";
};

// Sales opportunity summary for the primary strategy panel.
export type OpportunitySummary = {
  title: string;
  account: string;
  score: number;
  owner: string;
};

// External signal model used in the news panel.
export type NewsSignal = {
  headline: string;
  source: string;
  time: string;
};

// Domain model for talking points shown to executives.
export type TalkingPoint = {
  quote: string;
};

// Operational follow-up item shown in the action list.
export type NextAction = {
  id: string;
  title: string;
};

// Full dashboard payload returned by the dashboard service.
export type DashboardData = {
  kpis: DashboardKpi[];
  opportunities: OpportunitySummary[];
  activities: NewsSignal[];
  talkingPoints: TalkingPoint[];
  nextActions: NextAction[];
};

// Utility type for icon mapping within presentation components.
export type DashboardIconMap = Record<DashboardKpi["iconKey"], LucideIcon>;
