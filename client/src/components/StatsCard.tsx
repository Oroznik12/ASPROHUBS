import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  icon: LucideIcon;
  value: string;
  label: string;
  id?: string;
}

export function StatsCard({ icon: Icon, value, label, id }: StatsCardProps) {
  return (
    <Card data-testid={id ? `card-stat-${id}` : undefined}>
      <CardContent className="flex items-center gap-4 p-6">
        <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <div>
          <div className="text-2xl font-bold" data-testid={id ? `text-stat-value-${id}` : undefined}>
            {value}
          </div>
          <p className="text-sm text-muted-foreground" data-testid={id ? `text-stat-label-${id}` : undefined}>
            {label}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
