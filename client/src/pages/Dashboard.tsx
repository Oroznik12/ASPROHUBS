import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import type { Enrollment, Course } from "@shared/schema";
import { BookOpen, Clock, Trophy, TrendingUp, Award } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import { Certificate } from "@/components/Certificate";

export default function Dashboard() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [selectedCertificate, setSelectedCertificate] = useState<{ 
    enrollment: Enrollment & { course: Course };
  } | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: enrollments, isLoading } = useQuery<(Enrollment & { course: Course })[]>({
    queryKey: ["/api/enrollments"],
    enabled: isAuthenticated,
  });

  if (authLoading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const completedCourses = enrollments?.filter(e => (e.progress || 0) === 100).length || 0;
  const inProgressCourses = enrollments?.filter(e => (e.progress || 0) > 0 && (e.progress || 0) < 100).length || 0;
  const totalEnrollments = enrollments?.length || 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold" data-testid="text-dashboard-title">Welcome back, {user?.firstName || "Student"}!</h1>
          <p className="text-muted-foreground mt-2" data-testid="text-dashboard-subtitle">Continue your learning journey</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-courses">{totalEnrollments}</div>
              <p className="text-xs text-muted-foreground">Enrolled courses</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-in-progress">{inProgressCourses}</div>
              <p className="text-xs text-muted-foreground">Active learning</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-completed">{completedCourses}</div>
              <p className="text-xs text-muted-foreground">Certificates earned</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-progress">
                {totalEnrollments > 0 
                  ? Math.round((enrollments?.reduce((acc, e) => acc + (e.progress || 0), 0) || 0) / totalEnrollments)
                  : 0}%
              </div>
              <p className="text-xs text-muted-foreground">Average completion</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold" data-testid="text-enrolled-title">My Courses</h2>
            <Link href="/courses">
              <Button variant="outline" data-testid="button-browse-courses">Browse More Courses</Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="text-center py-12">Loading your courses...</div>
          ) : enrollments && enrollments.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.map((enrollment) => (
                <Card key={enrollment.id} className="hover-elevate" data-testid={`card-course-${enrollment.courseId}`}>
                  <CardHeader>
                    <CardTitle>{enrollment.course.title}</CardTitle>
                    <CardDescription>{enrollment.course.category}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Progress</span>
                          <span className="font-medium">{enrollment.progress}%</span>
                        </div>
                        <Progress value={enrollment.progress} />
                      </div>
                      {enrollment.progress === 100 && enrollment.certificateIssuedAt ? (
                        <div className="space-y-2">
                          <Button 
                            variant="outline" 
                            className="w-full gap-2" 
                            onClick={() => setSelectedCertificate({ enrollment })}
                            data-testid={`button-view-certificate-${enrollment.courseId}`}
                          >
                            <Award className="h-4 w-4" />
                            View Certificate
                          </Button>
                          <Link href={`/learn/${enrollment.courseId}`}>
                            <Button variant="secondary" className="w-full" data-testid={`button-review-${enrollment.courseId}`}>
                              Review Course
                            </Button>
                          </Link>
                        </div>
                      ) : (
                        <Link href={`/learn/${enrollment.courseId}`}>
                          <Button className="w-full" data-testid={`button-continue-${enrollment.courseId}`}>
                            {enrollment.progress === 0 ? "Start Learning" : enrollment.progress === 100 ? "Review" : "Continue"}
                          </Button>
                        </Link>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No courses yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start your learning journey by enrolling in a course
                </p>
                <Link href="/courses">
                  <Button data-testid="button-explore-courses">Explore Courses</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Certificate Dialog */}
      {selectedCertificate && (
        <Dialog open={!!selectedCertificate} onOpenChange={() => setSelectedCertificate(null)}>
          <DialogContent className="max-w-5xl">
            <DialogHeader>
              <DialogTitle>Course Completion Certificate</DialogTitle>
            </DialogHeader>
            <Certificate
              userName={`${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Student"}
              courseTitle={selectedCertificate.enrollment.course.title}
              completedAt={selectedCertificate.enrollment.completedAt || selectedCertificate.enrollment.certificateIssuedAt || new Date()}
              certificateId={selectedCertificate.enrollment.certificateUrl?.split("/").pop()}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
