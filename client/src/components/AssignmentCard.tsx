import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Upload, CheckCircle } from "lucide-react";

interface AssignmentCardProps {
  title: string;
  description: string;
  dueDate: string;
  status: "pending" | "submitted" | "graded";
  grade?: number;
  id?: string;
}

export function AssignmentCard({ title, description, dueDate, status, grade, id }: AssignmentCardProps) {
  const statusConfig = {
    pending: { label: "Pending", variant: "secondary" as const, icon: FileText },
    submitted: { label: "Submitted", variant: "default" as const, icon: Upload },
    graded: { label: "Graded", variant: "default" as const, icon: CheckCircle },
  };

  const config = statusConfig[status];
  const StatusIcon = config.icon;

  return (
    <Card data-testid={id ? `card-assignment-${id}` : undefined}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-2">
        <div className="flex-1">
          <CardTitle className="text-lg" data-testid={id ? `text-assignment-title-${id}` : undefined}>
            {title}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1" data-testid={id ? `text-assignment-due-${id}` : undefined}>
            Due: {dueDate}
          </p>
        </div>
        <Badge variant={config.variant} className="flex items-center gap-1" data-testid={id ? `badge-status-${id}` : undefined}>
          <StatusIcon className="h-3 w-3" />
          {config.label}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm" data-testid={id ? `text-assignment-description-${id}` : undefined}>
          {description}
        </p>
        {status === "graded" && grade !== undefined && (
          <div className="p-3 rounded-md bg-chart-3/10">
            <span className="text-sm font-medium" data-testid={id ? `text-grade-${id}` : undefined}>
              Grade: {grade}%
            </span>
          </div>
        )}
        {status === "pending" && (
          <Button className="w-full" data-testid={id ? `button-submit-${id}` : "button-submit-assignment"}>
            <Upload className="h-4 w-4 mr-2" />
            Submit Assignment
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
