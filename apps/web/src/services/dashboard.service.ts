import type { DashboardData } from "@/types/dashboard";

function isString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

// Guards client rendering against malformed or tampered payloads.
function isDashboardData(payload: unknown): payload is DashboardData {
  if (typeof payload !== "object" || payload === null) {
    return false;
  }

  const data = payload as Record<string, unknown>;

  if (!Array.isArray(data.kpis) || !Array.isArray(data.opportunities)) {
    return false;
  }

  if (!Array.isArray(data.activities) || !Array.isArray(data.talkingPoints)) {
    return false;
  }

  if (!Array.isArray(data.nextActions)) {
    return false;
  }

  const kpisValid = data.kpis.every((item) => {
    if (typeof item !== "object" || item === null) {
      return false;
    }

    const kpi = item as Record<string, unknown>;

    return (
      isString(kpi.label) &&
      isString(kpi.value) &&
      isString(kpi.delta) &&
      ["target", "sparkles", "calendar", "newspaper"].includes(
        String(kpi.iconKey),
      )
    );
  });

  const opportunitiesValid = data.opportunities.every((item) => {
    if (typeof item !== "object" || item === null) {
      return false;
    }

    const opportunity = item as Record<string, unknown>;

    return (
      isString(opportunity.title) &&
      isString(opportunity.account) &&
      isString(opportunity.owner) &&
      isNonNegativeNumber(opportunity.score)
    );
  });

  const activitiesValid = data.activities.every((item) => {
    if (typeof item !== "object" || item === null) {
      return false;
    }

    const activity = item as Record<string, unknown>;

    return (
      isString(activity.headline) &&
      isString(activity.source) &&
      isString(activity.time)
    );
  });

  const talkingPointsValid = data.talkingPoints.every((item) => {
    if (typeof item !== "object" || item === null) {
      return false;
    }

    const point = item as Record<string, unknown>;
    return isString(point.quote);
  });

  const actionsValid = data.nextActions.every((item) => {
    if (typeof item !== "object" || item === null) {
      return false;
    }

    const action = item as Record<string, unknown>;
    return isString(action.id) && isString(action.title);
  });

  return (
    kpisValid &&
    opportunitiesValid &&
    activitiesValid &&
    talkingPointsValid &&
    actionsValid
  );
}

// Mock payload used until backend APIs are connected.
const DASHBOARD_FIXTURE: DashboardData = {
  kpis: [
    {
      label: "Active Opportunities",
      value: "12",
      delta: "+3 this week",
      iconKey: "target",
    },
    {
      label: "AI Initiatives",
      value: "7",
      delta: "2 new signals",
      iconKey: "sparkles",
    },
    {
      label: "Upcoming Meetings",
      value: "4",
      delta: "Next in 2 hours",
      iconKey: "calendar",
    },
    {
      label: "News Alerts",
      value: "9",
      delta: "4 high impact",
      iconKey: "newspaper",
    },
  ],
  opportunities: [
    {
      title: "Fabric Modernization Play",
      account: "Contoso",
      score: 92,
      owner: "AE - Priya",
    },
    {
      title: "Copilot for Security Expansion",
      account: "Northwind",
      score: 88,
      owner: "Specialist - Daniel",
    },
    {
      title: "Azure OpenAI Discovery Workshop",
      account: "Fabrikam",
      score: 84,
      owner: "ATS - Mina",
    },
  ],
  activities: [
    {
      headline: "Contoso announces $120M GenAI investment",
      source: "Bloomberg",
      time: "26m ago",
    },
    {
      headline: "Northwind names new CIO focused on automation",
      source: "CNBC",
      time: "2h ago",
    },
    {
      headline: "Fabrikam starts data platform consolidation",
      source: "Reuters",
      time: "5h ago",
    },
  ],
  talkingPoints: [
    {
      quote:
        "How can Contoso reduce AI experimentation cost while scaling trusted copilots?",
    },
    {
      quote:
        "Fabric + Azure OpenAI provides a governed data-to-model pathway aligned to your roadmap.",
    },
    {
      quote: "We recommend a 2-week value discovery sprint with measurable KPIs.",
    },
  ],
  nextActions: [
    {
      id: "action-1",
      title: "Schedule Fabric workshop with Contoso architecture team",
    },
    {
      id: "action-2",
      title: "Prepare security copilot objection-handling memo",
    },
    {
      id: "action-3",
      title: "Export executive brief deck outline",
    },
  ],
};

// Loads dashboard payload and normalizes unexpected failures.
export async function fetchDashboardData(): Promise<DashboardData> {
  try {
    // Simulated network delay to make loading UX testable.
    await new Promise((resolve) => setTimeout(resolve, 250));

    const payload: unknown = DASHBOARD_FIXTURE;

    if (!isDashboardData(payload)) {
      throw new Error("Dashboard payload failed validation.");
    }

    return payload;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Failed to load dashboard data.");
  }
}

// Calls the BFF endpoint so client code does not access raw sources directly.
export async function fetchDashboardApiData(): Promise<DashboardData> {
  try {
    const demoRole = process.env.NEXT_PUBLIC_DEMO_USER_ROLE ?? "ats";
    const correlationId = crypto.randomUUID();

    const response = await fetch("/api/dashboard", {
      method: "GET",
      headers: {
        Accept: "application/json",
        "x-user-role": demoRole,
        "x-correlation-id": correlationId,
      },
      cache: "no-store",
      credentials: "same-origin",
    });

    if (!response.ok) {
      throw new Error("Failed to load dashboard data.");
    }

    const payload: unknown = await response.json();

    if (!isDashboardData(payload)) {
      throw new Error("Dashboard payload failed validation.");
    }

    return payload;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Failed to load dashboard data.");
  }
}
