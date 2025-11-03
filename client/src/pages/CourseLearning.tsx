import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation, Link } from "wouter";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QuizTaker } from "@/components/QuizTaker";
import { AssignmentSubmitter } from "@/components/AssignmentSubmitter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Course, Lesson, Enrollment, Quiz, Question, Assignment, AssignmentSubmission } from "@shared/schema";
import { CheckCircle2, Circle, ChevronLeft, ChevronRight, BookOpen, Clock, FileText } from "lucide-react";

type EnrollmentWithCourse = Enrollment & { course: Course };

export default function CoursePlayer() {
  const { courseId } = useParams();
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);

  // Check enrollment
  const { data: enrollmentCheck } = useQuery<{ enrolled: boolean; enrollment: Enrollment | null }>({
    queryKey: ["/api/enrollments/check", courseId],
    enabled: isAuthenticated && !!courseId,
  });

  // Get course details
  const { data: course } = useQuery<Course>({
    queryKey: ["/api/courses", courseId],
    enabled: !!courseId,
  });

  // Get lessons
  const { data: lessons = [], isLoading } = useQuery<Lesson[]>({
    queryKey: ["/api/courses", courseId, "lessons"],
    enabled: !!courseId,
  });

  // Get quizzes
  const { data: quizzes = [] } = useQuery<Quiz[]>({
    queryKey: ["/api/courses", courseId, "quizzes"],
    enabled: !!courseId,
  });

  // Get assignments
  const { data: assignments = [] } = useQuery<Assignment[]>({
    queryKey: ["/api/courses", courseId, "assignments"],
    enabled: !!courseId,
  });

  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [selectedQuizQuestions, setSelectedQuizQuestions] = useState<Question[]>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [assignmentSubmissions, setAssignmentSubmissions] = useState<Record<string, AssignmentSubmission>>({});

  const currentLesson = lessons[currentLessonIndex];

  // Get progress for current lesson
  const { data: lessonProgress, refetch: refetchProgress } = useQuery<{ completed: boolean }>({
    queryKey: ["/api/lesson-progress", currentLesson?.id],
    enabled: isAuthenticated && !!currentLesson?.id,
  });

  // Mark lesson complete mutation
  const markCompleteMutation = useMutation({
    mutationFn: async (lessonId: string) => {
      const response = await fetch(`/api/lesson-progress/${lessonId}`, {
        method: "PUT",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to mark lesson complete");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lesson-progress", currentLesson?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
      toast({
        title: "Progress Saved",
        description: "Lesson marked as complete!",
      });
    },
  });

  // Check if user is enrolled
  useEffect(() => {
    if (enrollmentCheck && !enrollmentCheck.enrolled && !isLoading) {
      toast({
        title: "Access Denied",
        description: "You must enroll in this course first.",
        variant: "destructive",
      });
      navigate(`/courses/${courseId}`);
    }
  }, [enrollmentCheck, isLoading, courseId, navigate, toast]);

  if (isLoading || !course) {
    return (
      <>
        <Navbar />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-lg">Loading course...</div>
        </div>
      </>
    );
  }

  if (lessons.length === 0) {
    return (
      <>
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardContent className="py-12 text-center">
              <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No lessons available yet</h3>
              <p className="text-muted-foreground mb-6">
                This course is still being prepared. Check back soon!
              </p>
              <Link href="/dashboard">
                <Button>Back to Dashboard</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  const handlePrevious = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentLessonIndex < lessons.length - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1);
    }
  };

  const handleMarkComplete = () => {
    if (currentLesson) {
      markCompleteMutation.mutate(currentLesson.id);
    }
  };

  const handleQuizSelect = async (quiz: Quiz) => {
    try {
      const response = await fetch(`/api/quizzes/${quiz.id}/questions`);
      if (!response.ok) throw new Error("Failed to load quiz questions");
      const questions = await response.json();
      setSelectedQuiz(quiz);
      setSelectedQuizQuestions(questions);
    } catch (error) {
      console.error("Error loading quiz:", error);
      toast({
        title: "Error",
        description: "Failed to load quiz questions",
        variant: "destructive",
      });
    }
  };

  const handleQuizSubmit = async (answers: Record<string, number>) => {
    if (!selectedQuiz || !user) return;
    
    try {
      // Calculate score locally
      let correctCount = 0;
      selectedQuizQuestions.forEach((q) => {
        if (answers[q.id] === q.correctAnswer) {
          correctCount++;
        }
      });

      const score = Math.round((correctCount / selectedQuizQuestions.length) * 100);
      const passed = score >= (selectedQuiz.passingScore || 70);

      const response = await fetch(`/api/quizzes/${selectedQuiz.id}/submit`, {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ answers, score, passed }),
        headers: { "Content-Type": "application/json" },
      });
      
      if (!response.ok) throw new Error("Failed to submit quiz");

      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
      
      toast({
        title: "Quiz Submitted",
        description: "Your quiz has been submitted successfully!",
      });
    } catch (error) {
      console.error("Error submitting quiz:", error);
      throw error;
    }
  };

  const handleAssignmentSelect = async (assignment: Assignment) => {
    if (!user) return;
    setSelectedAssignment(assignment);
    
    // Fetch existing submission if any
    try {
      const response = await fetch(`/api/users/${user.id}/assignments/${assignment.id}/submission`, {
        credentials: "include",
      });
      
      if (response.ok) {
        const submission = await response.json();
        setAssignmentSubmissions((prev) => ({ ...prev, [assignment.id]: submission }));
      }
    } catch (error) {
      console.error("Error fetching assignment submission:", error);
    }
  };

  const handleAssignmentSubmit = async (assignmentId: string, content: string) => {
    if (!user) return;
    
    try {
      const response = await fetch(`/api/assignments/${assignmentId}/submit`, {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ content }),
        headers: { "Content-Type": "application/json" },
      });
      
      if (!response.ok) throw new Error("Failed to submit assignment");
      
      const submission = await response.json();
      setAssignmentSubmissions((prev) => ({ ...prev, [assignmentId]: submission }));
      
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
      
      toast({
        title: "Assignment Submitted",
        description: "Your assignment has been submitted successfully!",
      });
    } catch (error) {
      console.error("Error submitting assignment:", error);
      throw error;
    }
  };

  const completedCount = lessons.filter((_, idx) => idx < currentLessonIndex).length;
  const progressPercentage = Math.round((completedCount / lessons.length) * 100);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background">
        <div className="border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" data-testid="button-back-dashboard">
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Dashboard
                  </Button>
                </Link>
                <div>
                  <h1 className="text-xl font-bold" data-testid="text-course-title">{course.title}</h1>
                  <p className="text-sm text-muted-foreground">{course.category}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm text-muted-foreground">
                  Lesson {currentLessonIndex + 1} of {lessons.length}
                </div>
                <div className="w-48">
                  <Progress value={progressPercentage} className="h-2" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar with lesson list */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Course Content</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="space-y-1">
                    {lessons.map((lesson, index) => (
                      <button
                        key={lesson.id}
                        onClick={() => setCurrentLessonIndex(index)}
                        className={`w-full px-4 py-3 text-left hover-elevate flex items-center gap-3 ${
                          index === currentLessonIndex ? "bg-accent" : ""
                        }`}
                        data-testid={`button-lesson-${index}`}
                      >
                        {lessonProgress?.completed ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium line-clamp-2">{lesson.title}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                            <Clock className="h-3 w-3" />
                            {lesson.duration} min
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main content area with tabs */}
            <div className="lg:col-span-3">
              <Tabs defaultValue="lessons" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="lessons" data-testid="tab-lessons">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Lessons ({lessons.length})
                  </TabsTrigger>
                  <TabsTrigger value="quizzes" data-testid="tab-quizzes">
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Quizzes ({quizzes.length})
                  </TabsTrigger>
                  <TabsTrigger value="assignments" data-testid="tab-assignments">
                    <FileText className="h-4 w-4 mr-2" />
                    Assignments ({assignments.length})
                  </TabsTrigger>
                </TabsList>

                {/* Lessons Tab */}
                <TabsContent value="lessons" className="space-y-6">
                  <Card>
                    <CardContent className="p-0">
                      {currentLesson?.videoUrl && (
                        <div className="aspect-video bg-black">
                          <video
                            controls
                            className="w-full h-full"
                            src={currentLesson.videoUrl}
                            data-testid="video-player"
                          >
                            Your browser does not support the video tag.
                          </video>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>{currentLesson?.title}</CardTitle>
                      {currentLesson?.description && (
                        <p className="text-muted-foreground">{currentLesson.description}</p>
                      )}
                    </CardHeader>
                    {currentLesson?.content && (
                      <CardContent>
                        <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: currentLesson.content }} />
                      </CardContent>
                    )}
                  </Card>

                  <div className="flex items-center justify-between gap-4">
                    <Button
                      variant="outline"
                      onClick={handlePrevious}
                      disabled={currentLessonIndex === 0}
                      data-testid="button-previous-lesson"
                    >
                      <ChevronLeft className="h-4 w-4 mr-2" />
                      Previous
                    </Button>

                    {!lessonProgress?.completed && (
                      <Button
                        onClick={handleMarkComplete}
                        disabled={markCompleteMutation.isPending}
                        data-testid="button-mark-complete"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Mark as Complete
                      </Button>
                    )}

                    <Button
                      onClick={handleNext}
                      disabled={currentLessonIndex === lessons.length - 1}
                      data-testid="button-next-lesson"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </TabsContent>

                {/* Quizzes Tab */}
                <TabsContent value="quizzes" className="space-y-6">
                  {selectedQuiz && selectedQuizQuestions.length > 0 ? (
                    <div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedQuiz(null)}
                        className="mb-4"
                        data-testid="button-back-to-quiz-list"
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Back to Quizzes
                      </Button>
                      <QuizTaker
                        quiz={selectedQuiz}
                        questions={selectedQuizQuestions}
                        onSubmit={handleQuizSubmit}
                      />
                    </div>
                  ) : quizzes.length > 0 ? (
                    <div className="grid gap-4">
                      {quizzes.map((quiz) => (
                        <Card key={quiz.id} className="hover-elevate cursor-pointer" onClick={() => handleQuizSelect(quiz)}>
                          <CardHeader>
                            <CardTitle className="text-lg">{quiz.title}</CardTitle>
                            {quiz.description && (
                              <CardDescription>{quiz.description}</CardDescription>
                            )}
                          </CardHeader>
                          <CardContent>
                            <div className="flex items-center justify-between">
                              <div className="text-sm text-muted-foreground">
                                Passing Score: {quiz.passingScore}%
                              </div>
                              <Button data-testid={`button-start-quiz-${quiz.id}`}>
                                Start Quiz
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="py-12 text-center">
                        <CheckCircle2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                        <h3 className="text-xl font-semibold mb-2">No quizzes available</h3>
                        <p className="text-muted-foreground">
                          Quizzes will be added to this course soon.
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                {/* Assignments Tab */}
                <TabsContent value="assignments" className="space-y-6">
                  {selectedAssignment ? (
                    <div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedAssignment(null)}
                        className="mb-4"
                        data-testid="button-back-to-assignment-list"
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Back to Assignments
                      </Button>
                      <AssignmentSubmitter
                        assignment={selectedAssignment}
                        existingSubmission={assignmentSubmissions[selectedAssignment.id]}
                        onSubmit={(content) => handleAssignmentSubmit(selectedAssignment.id, content)}
                      />
                    </div>
                  ) : assignments.length > 0 ? (
                    <div className="grid gap-4">
                      {assignments.map((assignment) => {
                        const submission = assignmentSubmissions[assignment.id];
                        const isOverdue = assignment.dueDate && new Date(assignment.dueDate) < new Date();
                        
                        return (
                          <Card
                            key={assignment.id}
                            className="hover-elevate cursor-pointer"
                            onClick={() => handleAssignmentSelect(assignment)}
                            data-testid={`card-assignment-${assignment.id}`}
                          >
                            <CardHeader>
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                  <CardTitle className="text-lg">{assignment.title}</CardTitle>
                                  <CardDescription className="line-clamp-2 mt-1">
                                    {assignment.description}
                                  </CardDescription>
                                </div>
                                <FileText className="h-6 w-6 text-muted-foreground flex-shrink-0" />
                              </div>
                            </CardHeader>
                            <CardContent>
                              <div className="flex items-center justify-between gap-4">
                                <div className="flex flex-wrap gap-2">
                                  {assignment.dueDate && (
                                    <Badge variant={isOverdue ? "destructive" : "secondary"}>
                                      <Clock className="h-3 w-3 mr-1" />
                                      Due: {new Date(assignment.dueDate).toLocaleDateString()}
                                    </Badge>
                                  )}
                                  {submission && (
                                    <Badge variant="default">
                                      <CheckCircle2 className="h-3 w-3 mr-1" />
                                      {submission.score !== null ? `Graded: ${submission.score}/${assignment.maxScore}` : "Submitted"}
                                    </Badge>
                                  )}
                                </div>
                                <Button data-testid={`button-view-assignment-${assignment.id}`}>
                                  {submission ? "View Submission" : "Submit Assignment"}
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="py-12 text-center">
                        <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                        <h3 className="text-xl font-semibold mb-2">No assignments available</h3>
                        <p className="text-muted-foreground">
                          Assignments will be added to this course soon.
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
