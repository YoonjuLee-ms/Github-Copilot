import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { NewsSignal } from "@/types/dashboard";

// News signal panel with source/time metadata.
export function NewsSignalsCard({ items }: { items: NewsSignal[] }) {
  return (
    <Card className="lg:col-span-4">
      <CardHeader>
        <CardTitle>Live News Signals</CardTitle>
        <CardDescription>Latest customer developments with source tracking.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item) => (
          <article
            key={item.headline}
            className="space-y-1 border-b border-border pb-3 last:border-b-0"
          >
            <p className="text-sm font-medium leading-snug">{item.headline}</p>
            <p className="text-xs text-muted-foreground">
              {item.source} · {item.time}
            </p>
          </article>
        ))}
      </CardContent>
    </Card>
  );
}
