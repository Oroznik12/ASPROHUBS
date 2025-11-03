import { Progress } from "@/components/ui/progress";

interface ProgressBarProps {
  value: number;
  label?: string;
  showPercentage?: boolean;
  id?: string;
}

export function ProgressBar({ value, label, showPercentage = true, id }: ProgressBarProps) {
  return (
    <div className="space-y-2" data-testid={id ? `progress-${id}` : undefined}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-sm">
          {label && <span className="text-muted-foreground">{label}</span>}
          {showPercentage && (
            <span className="font-medium" data-testid={id ? `text-progress-value-${id}` : undefined}>
              {value}%
            </span>
          )}
        </div>
      )}
      <Progress value={value} />
    </div>
  );
}
