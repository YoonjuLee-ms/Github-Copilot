import { ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { OpportunitySummary } from "@/types/dashboard";

// Opportunity panel showing prioritized Microsoft plays.
export function OpportunitiesCard({ items }: { items: OpportunitySummary[] }) {
  return (
    <Card className="lg:col-span-8">
      <CardHeader>
        <CardTitle>Top Microsoft Opportunities</CardTitle>
        <CardDescription>
          Prioritized opportunities generated from customer signals and AI initiatives.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item) => (
          <div
            key={item.title}
            className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1">
              <p className="font-medium">{item.title}</p>
              <p className="text-sm text-muted-foreground">
                {item.account} · {item.owner}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary">Score {item.score}</Badge>
              <Button size="sm" variant="ghost" className="gap-1">
                View
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
