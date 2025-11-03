import { StatsCard } from "../StatsCard";
import { Users } from "lucide-react";

export default function StatsCardExample() {
  return (
    <div className="p-4 max-w-sm">
      <StatsCard icon={Users} value="15,000+" label="Active Students" />
    </div>
  );
}
