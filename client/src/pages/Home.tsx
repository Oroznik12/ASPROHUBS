import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { CourseCard } from "@/components/CourseCard";
import { LearningOptions } from "@/components/LearningOptions";
import { StatsCard } from "@/components/StatsCard";
import { Award, Users, GraduationCap, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Course } from "@shared/schema";
import pmpImage from "@assets/stock_images/project_management_p_fd56ea56.jpg";
import baImage from "@assets/stock_images/business_analysis_da_7a449b98.jpg";
import itilImage from "@assets/stock_images/it_professional_tech_2e164a34.jpg";
import psmImage from "@assets/stock_images/scrum_agile_team_col_302f86ee.jpg";
import rmpImage from "@assets/stock_images/risk_management_prof_0f31b757.jpg";

export default function Home() {
  const { data: courses, isLoading, error } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  // Debug: log courses data
  console.log("Courses from API:", courses);

  // Fallback mock data with images for when no courses exist
  const mockCourses = [
    {
      id: "pmp",
      title: "PMP Certification Training",
      description: "Master project management with our comprehensive PMP certification course aligned with PMBOK 7th edition",
      image: pmpImage,
      duration: "40 hours",
      students: 2500,
      rating: 4.8,
      price: 599,
      category: "Project Management",
    },
    {
      id: "cbap",
      title: "Business Analysis CBAP",
      description: "Become a certified business analyst with hands-on training in requirements analysis and stakeholder management",
      image: baImage,
      duration: "35 hours",
      students: 1800,
      rating: 4.7,
      price: 549,
      category: "Business Analysis",
    },
    {
      id: "itil",
      title: "ITIL 4 Foundation",
      description: "Learn IT service management best practices and prepare for ITIL 4 Foundation certification",
      image: itilImage,
      duration: "20 hours",
      students: 3200,
      rating: 4.9,
      price: 399,
      category: "IT Service Management",
    },
    {
      id: "psm",
      title: "Professional Scrum Master",
      description: "Master Scrum framework and agile methodologies to lead high-performing teams",
      image: psmImage,
      duration: "16 hours",
      students: 2100,
      rating: 4.8,
      price: 449,
      category: "Agile & Scrum",
    },
    {
      id: "rmp",
      title: "Risk Management Professional",
      description: "Develop expertise in project risk management and earn your RMP certification",
      image: rmpImage,
      duration: "30 hours",
      students: 1500,
      rating: 4.6,
      price: 529,
      category: "Risk Management",
    },
    {
      id: "data-analysis",
      title: "Data Analysis Fundamentals",
      description: "Learn data analysis techniques, tools, and visualization for business decision making",
      image: baImage,
      duration: "25 hours",
      students: 2800,
      rating: 4.7,
      price: 479,
      category: "Data Analysis",
    },
  ];

  const displayCourses = courses && courses.length > 0 
    ? courses.slice(0, 6).map(course => ({
        id: course.id,
        title: course.title,
        description: course.description,
        image: course.imageUrl || pmpImage,
        duration: course.duration,
        students: course.studentCount || 0,
        rating: parseFloat(course.rating || "4.5"),
        price: parseFloat(course.price),
        category: course.category,
      }))
    : mockCourses;

  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />

      <section className="py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-featured-title">
              Featured Courses
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-featured-subtitle">
              Start your journey to professional certification with our top-rated courses
            </p>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              <p className="mt-4 text-muted-foreground">Loading courses...</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayCourses.map((course) => (
                <CourseCard key={course.id} {...course} />
              ))}
            </div>
          )}
        </div>
      </section>

      <LearningOptions />

      <section className="py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-stats-title">
              Trusted by Professionals Worldwide
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <StatsCard icon={Users} value="15,000+" label="Active Students" id="students" />
            <StatsCard icon={GraduationCap} value="50+" label="Expert Instructors" id="instructors" />
            <StatsCard icon={Award} value="98%" label="Pass Rate" id="pass-rate" />
            <StatsCard icon={TrendingUp} value="95%" label="Satisfaction Score" id="satisfaction" />
          </div>
        </div>
      </section>

      <footer className="border-t py-8 mt-16">
        <div className="container text-center text-sm text-muted-foreground">
          <p>&copy; 2024 ASPRO Business Solutions. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
