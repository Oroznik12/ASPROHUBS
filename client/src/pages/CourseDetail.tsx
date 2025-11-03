import { useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { Course, Lesson, Quiz, Assignment, TrainingSession } from "@shared/schema";
import { useRoute, Link } from "wouter";
import { Star, Users, Clock, CheckCircle, Award, BookOpen, Quote, Trophy, Target, Calendar, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Separator } from "@/components/ui/separator";

export default function CourseDetail() {
  const [, params] = useRoute("/courses/:id");
  const courseId = params?.id;
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Handle payment success/cancel from Stripe redirect
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const payment = urlParams.get("payment");
    
    if (payment === "success") {
      // Payment successful - invalidate enrollment cache
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments/check", courseId] });
      
      toast({
        title: "Payment Successful!",
        description: "You can now access the course materials",
      });
      
      // Remove query param from URL
      window.history.replaceState({}, "", `/courses/${courseId}`);
      
      // Redirect to learning page after a short delay
      setTimeout(() => {
        window.location.href = `/learn/${courseId}`;
      }, 2000);
    } else if (payment === "cancelled") {
      toast({
        title: "Payment Cancelled",
        description: "Your enrollment was not completed",
        variant: "destructive",
      });
      
      // Remove query param from URL
      window.history.replaceState({}, "", `/courses/${courseId}`);
    }
  }, [courseId, toast]);

  const { data: course, isLoading } = useQuery<Course>({
    queryKey: ["/api/courses", courseId],
    enabled: !!courseId,
  });

  const { data: lessons } = useQuery<Lesson[]>({
    queryKey: ["/api/courses", courseId, "lessons"],
    enabled: !!courseId,
  });

  const { data: quizzes } = useQuery<Quiz[]>({
    queryKey: ["/api/courses", courseId, "quizzes"],
    enabled: !!courseId,
  });

  // Fetch upcoming training sessions
  const { data: upcomingSessions = [] } = useQuery<TrainingSession[]>({
    queryKey: ["/api/courses", courseId, "training-sessions/upcoming"],
    enabled: !!courseId,
  });

  // Check enrollment status
  const { data: enrollmentCheck } = useQuery<{ enrolled: boolean; enrollment: any }>({
    queryKey: ["/api/enrollments/check", courseId],
    enabled: isAuthenticated && !!courseId,
  });

  const enrollMutation = useMutation({
    mutationFn: async () => {
      if (!isAuthenticated) {
        window.location.href = "/api/login";
        return;
      }

      // Check if Stripe is configured
      const hasStripe = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
      
      if (hasStripe) {
        // Create Stripe checkout session
        const response = await fetch("/api/create-checkout-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ courseId }),
        });

        if (!response.ok) {
          throw new Error("Failed to create checkout session");
        }

        const { url } = await response.json();
        window.location.href = url;
      } else {
        // Free enrollment (no payment required)
        await apiRequest("POST", "/api/enrollments", { courseId });
        return { freeEnrollment: true };
      }
    },
    onSuccess: (data: any) => {
      if (data?.freeEnrollment) {
        queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
        toast({
          title: "Enrolled Successfully!",
          description: "You can now access all course materials",
        });
        setTimeout(() => {
          window.location.href = `/learn/${courseId}`;
        }, 1000);
      }
    },
    onError: (error) => {
      toast({
        title: "Enrollment Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !course) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Project Manager",
      content: "This course transformed my career. The comprehensive curriculum and expert instruction helped me pass the certification on my first attempt!",
      rating: 5,
    },
    {
      name: "Michael Chen",
      role: "Business Analyst",
      content: "Outstanding quality and practical examples. The self-paced format allowed me to learn while working full-time.",
      rating: 5,
    },
    {
      name: "Emily Rodriguez",
      role: "IT Professional",
      content: "Best investment in my professional development. The instructors are knowledgeable and the materials are comprehensive.",
      rating: 5,
    },
  ];

  const whyTrainWithUs = [
    {
      icon: Trophy,
      title: "Expert Instructors",
      description: "Learn from industry-certified professionals with years of real-world experience",
    },
    {
      icon: Target,
      title: "High Success Rate",
      description: "98% of our students pass their certification exams on the first attempt",
    },
    {
      icon: BookOpen,
      title: "Comprehensive Materials",
      description: "Access to video lectures, PDFs, practice tests, and interactive quizzes",
    },
    {
      icon: Award,
      title: "Certification Support",
      description: "Ongoing support and guidance throughout your certification journey",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section with Course Image */}
      <div className="bg-primary text-primary-foreground">
        <div className="container py-12">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <Badge variant="secondary" className="mb-4">{course.category}</Badge>
              <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="heading-course-title">{course.title}</h1>
              <p className="text-lg mb-6 opacity-90">{course.description}</p>
              <div className="flex flex-wrap gap-6 text-sm mb-6">
                <div className="flex items-center">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400 mr-2" />
                  <span className="font-semibold">{course.rating || "4.8"}</span>
                  <span className="ml-1 opacity-90">({course.studentCount} reviews)</span>
                </div>
                <div className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  <span>{course.studentCount} students enrolled</span>
                </div>
                <div className="flex items-center">
                  <Clock className="w-5 h-5 mr-2" />
                  <span>{course.duration} of content</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-3xl font-bold">${course.price}</div>
                <Button
                  size="lg"
                  variant="secondary"
                  data-testid="button-register"
                  onClick={() => enrollMutation.mutate()}
                  disabled={enrollMutation.isPending}
                >
                  {enrollMutation.isPending ? "Registering..." : "Register Now"}
                </Button>
              </div>
            </div>
            {course.imageUrl && (
              <div className="aspect-video rounded-lg overflow-hidden shadow-2xl">
                <img
                  src={course.imageUrl}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Course Information */}
      <div className="container py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* What You'll Learn */}
            <Card>
              <CardHeader>
                <CardTitle>What You'll Learn</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    "Master core concepts and best practices",
                    "Gain hands-on experience with real-world scenarios",
                    "Prepare for certification exam success",
                    "Learn from industry experts",
                    "Access comprehensive study materials",
                    "Join a community of professionals",
                  ].map((item, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Course Curriculum */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BookOpen className="w-5 h-5 mr-2" />
                  Course Curriculum
                </CardTitle>
                <CardDescription>
                  {lessons?.length || 0} comprehensive lessons covering all exam topics
                </CardDescription>
              </CardHeader>
              <CardContent>
                {lessons && lessons.length > 0 ? (
                  <div className="space-y-3">
                    {lessons.map((lesson, index) => (
                      <div key={lesson.id} className="flex items-start gap-3 p-4 rounded-lg hover-elevate" data-testid={`lesson-${lesson.id}`}>
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-semibold">{index + 1}</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium mb-1">{lesson.title}</h4>
                          {lesson.description && (
                            <p className="text-sm text-muted-foreground">{lesson.description}</p>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground whitespace-nowrap">{lesson.duration} min</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Comprehensive curriculum available upon enrollment</p>
                )}
              </CardContent>
            </Card>

            {/* Importance of Certification */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="w-5 h-5 mr-2" />
                  Why This Certification Matters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p>
                  Earning your {course.category} certification demonstrates your expertise and commitment to 
                  professional excellence. This globally recognized credential:
                </p>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span><strong>Validates Your Skills:</strong> Proves your knowledge and competency to employers and clients</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span><strong>Advances Your Career:</strong> Opens doors to higher positions and better opportunities</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span><strong>Increases Earning Potential:</strong> Certified professionals earn 20-30% more on average</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span><strong>Global Recognition:</strong> Respected worldwide across industries and organizations</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Testimonials */}
            <div>
              <h2 className="text-2xl font-bold mb-6">What Our Students Say</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {testimonials.map((testimonial, index) => (
                  <Card key={index}>
                    <CardContent className="pt-6">
                      <div className="flex mb-3">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                      <Quote className="w-8 h-8 text-muted-foreground mb-3" />
                      <p className="mb-4 italic">{testimonial.content}</p>
                      <div>
                        <p className="font-semibold">{testimonial.name}</p>
                        <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 space-y-6">
              {/* Registration Options */}
              <Card>
                <CardHeader>
                  <CardTitle>Enrollment Options</CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="lms" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="lms" data-testid="tab-self-paced">Self-Paced LMS</TabsTrigger>
                      <TabsTrigger value="live" data-testid="tab-live-training">Live Training</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="lms" className="space-y-4 mt-4">
                      <div>
                        <div className="text-3xl font-bold mb-2">${course.price}</div>
                        <p className="text-sm text-muted-foreground mb-4">One-time payment for lifetime access</p>
                        
                        {enrollmentCheck?.enrolled ? (
                          <Link href={`/learn/${courseId}`}>
                            <Button
                              className="w-full"
                              size="lg"
                              data-testid="button-start-learning"
                            >
                              Continue Learning
                            </Button>
                          </Link>
                        ) : (
                          <Button
                            className="w-full"
                            size="lg"
                            data-testid="button-enroll"
                            onClick={() => enrollMutation.mutate()}
                            disabled={enrollMutation.isPending}
                          >
                            {enrollMutation.isPending ? "Processing..." : "Enroll Now"}
                          </Button>
                        )}
                      </div>
                      
                      <Separator />
                      
                      <div className="space-y-3 text-sm">
                        <div className="flex items-center">
                          <CheckCircle className="w-4 w-4 mr-2 text-green-600 flex-shrink-0" />
                          <span>Full lifetime access</span>
                        </div>
                        <div className="flex items-center">
                          <CheckCircle className="w-4 h-4 mr-2 text-green-600 flex-shrink-0" />
                          <span>Certificate of completion</span>
                        </div>
                        <div className="flex items-center">
                          <CheckCircle className="w-4 h-4 mr-2 text-green-600 flex-shrink-0" />
                          <span>Self-paced learning</span>
                        </div>
                        <div className="flex items-center">
                          <CheckCircle className="w-4 h-4 mr-2 text-green-600 flex-shrink-0" />
                          <span>Practice tests and quizzes</span>
                        </div>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="live" className="mt-4">
                      {upcomingSessions.length > 0 ? (
                        <div className="space-y-3">
                          <p className="text-sm text-muted-foreground mb-3">
                            Join an upcoming cohort with live instruction
                          </p>
                          {upcomingSessions.map((session) => (
                            <Card key={session.id} className="overflow-hidden">
                              <CardContent className="p-4 space-y-3">
                                <div className="flex items-start justify-between gap-2">
                                  <Badge variant={session.sessionType === "virtual" ? "default" : "secondary"}>
                                    {session.sessionType === "virtual" ? "Virtual" : "Classroom"}
                                  </Badge>
                                  <div className="text-lg font-bold">${session.price}</div>
                                </div>
                                
                                <div className="space-y-2 text-sm">
                                  <div className="flex items-start gap-2">
                                    <Calendar className="w-4 h-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                                    <div>
                                      <div className="font-medium">
                                        {new Date(session.startDate).toLocaleDateString()}
                                      </div>
                                      <div className="text-muted-foreground text-xs">
                                        {new Date(session.startDate).toLocaleTimeString()} - {new Date(session.endDate).toLocaleTimeString()}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  {session.location && (
                                    <div className="flex items-start gap-2">
                                      <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                                      <span className="text-xs break-all line-clamp-2">{session.location}</span>
                                    </div>
                                  )}
                                  
                                  <div className="flex items-center gap-2">
                                    <Users className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-xs">
                                      {session.enrolledCount ?? 0} / {session.capacity} enrolled
                                    </span>
                                  </div>
                                </div>
                                
                                <Link href={`/training-sessions/${session.id}`}>
                                  <Button
                                    className="w-full"
                                    size="sm"
                                    disabled={(session.enrolledCount ?? 0) >= session.capacity}
                                    data-testid={`button-register-session-${session.id}`}
                                  >
                                    {(session.enrolledCount ?? 0) >= session.capacity ? "Session Full" : "Register for Session"}
                                  </Button>
                                </Link>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                          <p>No upcoming live training sessions</p>
                          <p className="text-sm mt-1">Check back later or enroll in self-paced LMS</p>
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Why Train With Us */}
              <Card>
                <CardHeader>
                  <CardTitle>Why Train With Us</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {whyTrainWithUs.map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <div key={index} className="flex gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-semibold mb-1">{item.title}</h4>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <footer className="border-t py-8 mt-16">
        <div className="container text-center text-sm text-muted-foreground">
          <p>&copy; 2024 ASPRO Business Solutions. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
