import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Video, Edit, Trash2, GripVertical, FileQuestion, FileText, ArrowLeft } from "lucide-react";
import type { Course, Lesson, Quiz, Question, Assignment } from "@shared/schema";
import { Link } from "wouter";

export default function CourseEditor() {
  const [, params] = useRoute("/admin/courses/:id/edit");
  const courseId = params?.id;
  const { toast } = useToast();

  // Fetch course data
  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: ["/api/courses", courseId],
    enabled: !!courseId,
  });

  // Fetch lessons
  const { data: lessons = [] } = useQuery<Lesson[]>({
    queryKey: ["/api/courses", courseId, "lessons"],
    enabled: !!courseId,
  });

  // Fetch quizzes
  const { data: quizzes = [] } = useQuery<Quiz[]>({
    queryKey: ["/api/courses", courseId, "quizzes"],
    enabled: !!courseId,
  });

  // Fetch assignments
  const { data: assignments = [] } = useQuery<Assignment[]>({
    queryKey: ["/api/courses", courseId, "assignments"],
    enabled: !!courseId,
  });

  if (courseLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Course not found</p>
        <Link href="/admin/courses">
          <Button variant="outline" className="mt-4">
            Back to Courses
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/courses">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-course-title">{course.title}</h1>
            <p className="text-muted-foreground">{course.category}</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="lessons" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="lessons" data-testid="tab-lessons">
            <Video className="h-4 w-4 mr-2" />
            Lessons ({lessons.length})
          </TabsTrigger>
          <TabsTrigger value="quizzes" data-testid="tab-quizzes">
            <FileQuestion className="h-4 w-4 mr-2" />
            Quizzes ({quizzes.length})
          </TabsTrigger>
          <TabsTrigger value="assignments" data-testid="tab-assignments">
            <FileText className="h-4 w-4 mr-2" />
            Assignments ({assignments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lessons" className="space-y-4">
          <LessonManager courseId={courseId!} lessons={lessons} />
        </TabsContent>

        <TabsContent value="quizzes" className="space-y-4">
          <QuizManager courseId={courseId!} quizzes={quizzes} />
        </TabsContent>

        <TabsContent value="assignments" className="space-y-4">
          <AssignmentManager courseId={courseId!} assignments={assignments} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Lesson Manager Component
function LessonManager({ courseId, lessons }: { courseId: string; lessons: Lesson[] }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    videoUrl: "",
    content: "",
    duration: 0,
    orderIndex: lessons.length,
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, courseId }),
      });
      if (!response.ok) throw new Error("Failed to create lesson");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "lessons"] });
      toast({ title: "Success", description: "Lesson created successfully" });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create lesson", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await fetch(`/api/lessons/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update lesson");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "lessons"] });
      toast({ title: "Success", description: "Lesson updated successfully" });
      setIsDialogOpen(false);
      setEditingLesson(null);
      resetForm();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update lesson", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/lessons/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Failed to delete lesson");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "lessons"] });
      toast({ title: "Success", description: "Lesson deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete lesson", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      videoUrl: "",
      content: "",
      duration: 0,
      orderIndex: lessons.length,
    });
  };

  const openEditDialog = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setFormData({
      title: lesson.title,
      description: lesson.description || "",
      videoUrl: lesson.videoUrl || "",
      content: lesson.content || "",
      duration: lesson.duration,
      orderIndex: lesson.orderIndex,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editingLesson) {
      updateMutation.mutate({ id: editingLesson.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const sortedLessons = [...lessons].sort((a, b) => a.orderIndex - b.orderIndex);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Course Lessons</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingLesson(null); resetForm(); }} data-testid="button-add-lesson">
              <Plus className="h-4 w-4 mr-2" />
              Add Lesson
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingLesson ? "Edit Lesson" : "Add New Lesson"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Lesson title"
                  data-testid="input-lesson-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Lesson description"
                  data-testid="input-lesson-description"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="videoUrl">Video URL</Label>
                <Input
                  id="videoUrl"
                  value={formData.videoUrl}
                  onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                  placeholder="https://youtube.com/watch?v=..."
                  data-testid="input-lesson-video"
                />
                <p className="text-xs text-muted-foreground">YouTube, Vimeo, or direct video URL</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Lesson content, notes, or transcript"
                  rows={6}
                  data-testid="input-lesson-content"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (minutes) *</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
                    placeholder="30"
                    data-testid="input-lesson-duration"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="orderIndex">Order</Label>
                  <Input
                    id="orderIndex"
                    type="number"
                    value={formData.orderIndex}
                    onChange={(e) => setFormData({ ...formData, orderIndex: parseInt(e.target.value) || 0 })}
                    data-testid="input-lesson-order"
                  />
                </div>
              </div>
              <Button 
                onClick={handleSubmit} 
                className="w-full"
                disabled={!formData.title || formData.duration === 0}
                data-testid="button-save-lesson"
              >
                {editingLesson ? "Update Lesson" : "Create Lesson"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {sortedLessons.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Video className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No lessons yet. Add your first lesson to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {sortedLessons.map((lesson, index) => (
            <Card key={lesson.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <GripVertical className="h-5 w-5 text-muted-foreground" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">Lesson {index + 1}</span>
                    <h3 className="font-semibold" data-testid={`text-lesson-title-${lesson.id}`}>{lesson.title}</h3>
                  </div>
                  {lesson.description && (
                    <p className="text-sm text-muted-foreground mt-1">{lesson.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <span>{lesson.duration} minutes</span>
                    {lesson.videoUrl && <span>• Video included</span>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(lesson)}
                    data-testid={`button-edit-lesson-${lesson.id}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (confirm("Are you sure you want to delete this lesson?")) {
                        deleteMutation.mutate(lesson.id);
                      }
                    }}
                    data-testid={`button-delete-lesson-${lesson.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Quiz Manager Component
function QuizManager({ courseId, quizzes }: { courseId: string; quizzes: Quiz[] }) {
  const [isQuizDialogOpen, setIsQuizDialogOpen] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const { toast } = useToast();

  const [quizData, setQuizData] = useState({
    title: "",
    description: "",
    passingScore: 70,
  });

  const createQuizMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, courseId }),
      });
      if (!response.ok) throw new Error("Failed to create quiz");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "quizzes"] });
      toast({ title: "Success", description: "Quiz created successfully" });
      setIsQuizDialogOpen(false);
      resetQuizForm();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create quiz", variant: "destructive" });
    },
  });

  const resetQuizForm = () => {
    setQuizData({ title: "", description: "", passingScore: 70 });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Course Quizzes</h2>
        <Dialog open={isQuizDialogOpen} onOpenChange={setIsQuizDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setSelectedQuiz(null); resetQuizForm(); }} data-testid="button-add-quiz">
              <Plus className="h-4 w-4 mr-2" />
              Add Quiz
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Quiz</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="quiz-title">Quiz Title *</Label>
                <Input
                  id="quiz-title"
                  value={quizData.title}
                  onChange={(e) => setQuizData({ ...quizData, title: e.target.value })}
                  placeholder="Quiz title"
                  data-testid="input-quiz-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quiz-description">Description</Label>
                <Textarea
                  id="quiz-description"
                  value={quizData.description}
                  onChange={(e) => setQuizData({ ...quizData, description: e.target.value })}
                  placeholder="Quiz description"
                  data-testid="input-quiz-description"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="passing-score">Passing Score (%)</Label>
                <Input
                  id="passing-score"
                  type="number"
                  min="0"
                  max="100"
                  value={quizData.passingScore}
                  onChange={(e) => setQuizData({ ...quizData, passingScore: parseInt(e.target.value) || 70 })}
                  data-testid="input-passing-score"
                />
              </div>
              <Button 
                onClick={() => createQuizMutation.mutate(quizData)}
                className="w-full"
                disabled={!quizData.title}
                data-testid="button-save-quiz"
              >
                Create Quiz
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {quizzes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileQuestion className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No quizzes yet. Add your first quiz to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} courseId={courseId} />
          ))}
        </div>
      )}
    </div>
  );
}

// Quiz Card with Question Management
function QuizCard({ quiz, courseId }: { quiz: Quiz; courseId: string }) {
  const [isQuestionDialogOpen, setIsQuestionDialogOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const { toast } = useToast();

  const { data: questions = [] } = useQuery<Question[]>({
    queryKey: ["/api/quizzes", quiz.id, "questions"],
    enabled: isExpanded,
  });

  const [questionData, setQuestionData] = useState({
    question: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
    explanation: "",
    orderIndex: 0,
  });

  const createQuestionMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, quizId: quiz.id }),
      });
      if (!response.ok) throw new Error("Failed to create question");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quizzes", quiz.id, "questions"] });
      toast({ title: "Success", description: "Question added successfully" });
      setIsQuestionDialogOpen(false);
      resetQuestionForm();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add question", variant: "destructive" });
    },
  });

  const resetQuestionForm = () => {
    setQuestionData({
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
      explanation: "",
      orderIndex: questions.length,
    });
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...questionData.options];
    newOptions[index] = value;
    setQuestionData({ ...questionData, options: newOptions });
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold" data-testid={`text-quiz-title-${quiz.id}`}>{quiz.title}</h3>
              <Badge variant="secondary">{questions.length} questions</Badge>
            </div>
            {quiz.description && (
              <p className="text-sm text-muted-foreground mt-1">{quiz.description}</p>
            )}
            <p className="text-sm text-muted-foreground mt-2">Passing Score: {quiz.passingScore}%</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            data-testid={`button-toggle-quiz-${quiz.id}`}
          >
            {isExpanded ? "Collapse" : "Manage Questions"}
          </Button>
        </div>

        {isExpanded && (
          <div className="mt-4 space-y-4 pt-4 border-t">
            <div className="flex justify-between items-center">
              <h4 className="font-medium">Questions</h4>
              <Dialog open={isQuestionDialogOpen} onOpenChange={setIsQuestionDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" onClick={resetQuestionForm} data-testid={`button-add-question-${quiz.id}`}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Question
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add Question</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="question-text">Question *</Label>
                      <Textarea
                        id="question-text"
                        value={questionData.question}
                        onChange={(e) => setQuestionData({ ...questionData, question: e.target.value })}
                        placeholder="Enter your question"
                        rows={3}
                        data-testid="input-question-text"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Answer Options *</Label>
                      {questionData.options.map((option, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <span className="text-sm font-medium w-8">{String.fromCharCode(65 + index)}.</span>
                          <Input
                            value={option}
                            onChange={(e) => updateOption(index, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + index)}`}
                            data-testid={`input-option-${index}`}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="correct-answer">Correct Answer *</Label>
                      <select
                        id="correct-answer"
                        value={questionData.correctAnswer}
                        onChange={(e) => setQuestionData({ ...questionData, correctAnswer: parseInt(e.target.value) })}
                        className="w-full p-2 border rounded-md"
                        data-testid="select-correct-answer"
                      >
                        {questionData.options.map((option, index) => (
                          <option key={index} value={index}>
                            {String.fromCharCode(65 + index)}. {option || `Option ${String.fromCharCode(65 + index)}`}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="explanation">Explanation (Optional)</Label>
                      <Textarea
                        id="explanation"
                        value={questionData.explanation}
                        onChange={(e) => setQuestionData({ ...questionData, explanation: e.target.value })}
                        placeholder="Explain why this is the correct answer"
                        rows={3}
                        data-testid="input-explanation"
                      />
                    </div>
                    <Button
                      onClick={() => createQuestionMutation.mutate(questionData)}
                      className="w-full"
                      disabled={!questionData.question || questionData.options.some(opt => !opt)}
                      data-testid="button-save-question"
                    >
                      Add Question
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {questions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No questions yet. Add your first question to get started.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {questions.sort((a, b) => a.orderIndex - b.orderIndex).map((q, index) => (
                  <Card key={q.id} className="bg-muted/50">
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        <span className="text-sm font-medium text-muted-foreground mt-1">{index + 1}.</span>
                        <div className="flex-1">
                          <p className="font-medium" data-testid={`text-question-${q.id}`}>{q.question}</p>
                          <div className="mt-2 space-y-1">
                            {(q.options as string[]).map((option, optIndex) => (
                              <div
                                key={optIndex}
                                className={`text-sm p-2 rounded ${
                                  optIndex === q.correctAnswer
                                    ? "bg-green-100 dark:bg-green-900/30 font-medium"
                                    : "bg-background"
                                }`}
                              >
                                {String.fromCharCode(65 + optIndex)}. {option}
                              </div>
                            ))}
                          </div>
                          {q.explanation && (
                            <p className="text-sm text-muted-foreground mt-2 italic">
                              Explanation: {q.explanation}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Assignment Manager Component
function AssignmentManager({ courseId, assignments }: { courseId: string; assignments: Assignment[] }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dueDate: "",
    maxScore: 100,
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, courseId }),
      });
      if (!response.ok) throw new Error("Failed to create assignment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId, "assignments"] });
      toast({ title: "Success", description: "Assignment created successfully" });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create assignment", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      dueDate: "",
      maxScore: 100,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Course Assignments</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingAssignment(null); resetForm(); }} data-testid="button-add-assignment">
              <Plus className="h-4 w-4 mr-2" />
              Add Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Assignment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="assignment-title">Title *</Label>
                <Input
                  id="assignment-title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Assignment title"
                  data-testid="input-assignment-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assignment-description">Description *</Label>
                <Textarea
                  id="assignment-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Assignment instructions and requirements"
                  rows={6}
                  data-testid="input-assignment-description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="due-date">Due Date (Optional)</Label>
                  <Input
                    id="due-date"
                    type="datetime-local"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    data-testid="input-due-date"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-score">Max Score</Label>
                  <Input
                    id="max-score"
                    type="number"
                    min="0"
                    value={formData.maxScore}
                    onChange={(e) => setFormData({ ...formData, maxScore: parseInt(e.target.value) || 100 })}
                    data-testid="input-max-score"
                  />
                </div>
              </div>
              <Button
                onClick={() => {
                  const payload = {
                    ...formData,
                    dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
                  };
                  createMutation.mutate(payload);
                }}
                className="w-full"
                disabled={!formData.title || !formData.description}
                data-testid="button-save-assignment"
              >
                Create Assignment
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {assignments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No assignments yet. Add your first assignment to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {assignments.map((assignment) => (
            <Card key={assignment.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold" data-testid={`text-assignment-title-${assignment.id}`}>
                      {assignment.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">
                      {assignment.description}
                    </p>
                    <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                      <span>Max Score: {assignment.maxScore}</span>
                      {assignment.dueDate && (
                        <span>• Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
