import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { TrainingSession, Course } from "@shared/schema";
import { useRoute, useLocation } from "wouter";
import { Calendar, MapPin, Users, DollarSign, CheckCircle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Separator } from "@/components/ui/separator";

export default function TrainingSessionDetail() {
  const [, params] = useRoute("/training-sessions/:id");
  const sessionId = params?.id;
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: session, isLoading } = useQuery<TrainingSession>({
    queryKey: [`/api/training-sessions/${sessionId}`],
    enabled: !!sessionId,
  });

  const { data: course } = useQuery<Course>({
    queryKey: ["/api/courses", session?.courseId],
    enabled: !!session?.courseId,
  });

  const enrollMutation = useMutation({
    mutationFn: async () => {
      if (!isAuthenticated) {
        window.location.href = "/api/login";
        return;
      }

      // For now, we'll use free enrollment
      // In production, you would integrate with Stripe for payment
      const response = await fetch(`/api/training-sessions/${sessionId}/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to enroll");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/training-sessions/${sessionId}`] });
      toast({
        title: "Registration Successful!",
        description: "You've been registered for this training session. Check your email for details.",
      });
      setTimeout(() => {
        setLocation("/dashboard");
      }, 2000);
    },
    onError: (error: Error) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !session) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  const isSessionFull = (session.enrolledCount ?? 0) >= session.capacity;
  const spotsLeft = session.capacity - (session.enrolledCount ?? 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <div className="bg-primary text-primary-foreground">
        <div className="container py-12">
          <div>
            <Badge variant="secondary" className="mb-4">
              {session.sessionType === "virtual" ? "Virtual Training" : "Classroom Training"}
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="heading-session-title">
              {course?.title || "Training Session"}
            </h1>
            <p className="text-lg opacity-90 mb-6">
              Live instructor-led training session {session.sessionType === "virtual" ? "online" : "in-person"}
            </p>
            <div className="flex flex-wrap gap-6 text-sm">
              <div className="flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                <span>{new Date(session.startDate).toLocaleDateString("en-US", { 
                  weekday: "long", 
                  year: "numeric", 
                  month: "long", 
                  day: "numeric" 
                })}</span>
              </div>
              <div className="flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                <span>
                  {new Date(session.startDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  {" - "}
                  {new Date(session.endDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
              <div className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                <span>{spotsLeft} spots remaining</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Session Details */}
            <Card>
              <CardHeader>
                <CardTitle>Session Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">About This Session</h3>
                  <p className="text-muted-foreground">
                    {course?.description || "Join this comprehensive training session with expert instructors and hands-on learning."}
                  </p>
                </div>

                <Separator />

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Schedule
                    </h4>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>Start: {new Date(session.startDate).toLocaleString()}</p>
                      <p>End: {new Date(session.endDate).toLocaleString()}</p>
                    </div>
                  </div>

                  {session.location && (
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {session.sessionType === "virtual" ? "Meeting Link" : "Location"}
                      </h4>
                      <p className="text-sm text-muted-foreground break-all">
                        {session.location}
                      </p>
                    </div>
                  )}
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">What's Included</h4>
                  <div className="grid md:grid-cols-2 gap-3">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">Live instructor-led sessions</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">Interactive Q&A sessions</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">Hands-on exercises</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">Course materials</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">Certificate of completion</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">Post-session support</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Course Information */}
            {course && (
              <Card>
                <CardHeader>
                  <CardTitle>About the Course</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-semibold mb-1">{course.title}</h4>
                      <p className="text-sm text-muted-foreground">{course.description}</p>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span>Category: {course.category}</span>
                      <span>•</span>
                      <span>Duration: {course.duration}</span>
                      <span>•</span>
                      <span>Rating: {course.rating}/5.0</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar - Registration */}
          <div className="lg:col-span-1">
            <div className="sticky top-20">
              <Card>
                <CardHeader>
                  <div className="space-y-2">
                    <div className="flex items-baseline gap-2">
                      <DollarSign className="w-6 h-6" />
                      <span className="text-3xl font-bold">${session.price}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Per participant</p>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isSessionFull ? (
                    <div className="text-center py-4">
                      <Badge variant="destructive" className="mb-2">Session Full</Badge>
                      <p className="text-sm text-muted-foreground">
                        This session has reached maximum capacity
                      </p>
                    </div>
                  ) : (
                    <>
                      <Button
                        className="w-full"
                        size="lg"
                        onClick={() => enrollMutation.mutate()}
                        disabled={enrollMutation.isPending}
                        data-testid="button-register"
                      >
                        {enrollMutation.isPending ? "Processing..." : "Register Now"}
                      </Button>
                      
                      <div className="text-center">
                        <p className="text-sm font-medium text-orange-600">
                          Only {spotsLeft} {spotsLeft === 1 ? "spot" : "spots"} left!
                        </p>
                      </div>
                    </>
                  )}

                  <Separator />

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Session Type:</span>
                      <span className="font-medium capitalize">{session.sessionType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Enrolled:</span>
                      <span className="font-medium">{session.enrolledCount} / {session.capacity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge variant={session.status === "upcoming" ? "default" : "secondary"}>
                        {session.status}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
