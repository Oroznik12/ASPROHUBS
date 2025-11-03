import { CourseCard } from "../CourseCard";
import pmpImage from "@assets/stock_images/project_management_p_fd56ea56.jpg";

export default function CourseCardExample() {
  return (
    <div className="p-4 max-w-sm">
      <CourseCard
        id="pmp"
        title="PMP Certification Training"
        description="Master project management with our comprehensive PMP certification course aligned with PMBOK 7th edition"
        image={pmpImage}
        duration="40 hours"
        students={2500}
        rating={4.8}
        price={599}
        category="Project Management"
      />
    </div>
  );
}
