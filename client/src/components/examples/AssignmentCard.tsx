import { AssignmentCard } from "../AssignmentCard";

export default function AssignmentCardExample() {
  return (
    <div className="p-4 max-w-md">
      <AssignmentCard
        title="Project Charter Development"
        description="Create a comprehensive project charter for a hypothetical IT project"
        dueDate="Oct 15, 2024"
        status="pending"
      />
    </div>
  );
}
