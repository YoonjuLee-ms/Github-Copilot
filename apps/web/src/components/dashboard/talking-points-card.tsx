import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { TalkingPoint } from "@/types/dashboard";

// Executive talking points panel for customer meetings.
export function TalkingPointsCard({ items }: { items: TalkingPoint[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Executive Talking Points</CardTitle>
        <CardDescription>CIO-focused briefing for next customer meeting.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {items.map((item) => (
          <div key={item.quote} className="rounded-lg bg-muted p-3">
            &quot;{item.quote}&quot;
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
