import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { NextAction } from "@/types/dashboard";

// Next action list used by sales teams for execution follow-up.
export function NextActionsCard({ items }: { items: NextAction[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Next Actions</CardTitle>
        <CardDescription>Cross-functional follow-ups before Friday QBR.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item) => (
          <label
            key={item.id}
            className="flex items-start gap-3 rounded-md border border-border p-3 text-sm"
          >
            <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-border" />
            <span>{item.title}</span>
          </label>
        ))}
      </CardContent>
    </Card>
  );
}
