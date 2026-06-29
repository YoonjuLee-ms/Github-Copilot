import { Calendar, Newspaper, Sparkles, Target } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DashboardIconMap, DashboardKpi } from "@/types/dashboard";

const iconMap: DashboardIconMap = {
  target: Target,
  sparkles: Sparkles,
  calendar: Calendar,
  newspaper: Newspaper,
};

// KPI row displaying high-level executive metrics.
export function KpiGrid({ items }: { items: DashboardKpi[] }) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = iconMap[item.iconKey];

        return (
          <Card key={item.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.label}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-semibold tracking-tight">{item.value}</div>
              <p className="text-xs text-muted-foreground">{item.delta}</p>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
