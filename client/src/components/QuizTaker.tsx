import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, BookOpen, Trophy, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Quiz, Question } from "@shared/schema";

interface QuizTakerProps {
  quiz: Quiz;
  questions: Question[];
  onSubmit: (answers: Record<string, number>) => Promise<void>;
  previousAttempts?: Array<{ score: number; passed: boolean; attemptedAt: Date }>;
}

export function QuizTaker({ quiz, questions, onSubmit, previousAttempts = [] }: QuizTakerProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<{
    score: number;
    passed: boolean;
    correctCount: number;
    totalQuestions: number;
  } | null>(null);

  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;
  const answeredCount = Object.keys(answers).length;

  const handleAnswerSelect = (questionId: string, answerIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answerIndex }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (answeredCount < totalQuestions) {
      if (!confirm(`You have only answered ${answeredCount} out of ${totalQuestions} questions. Submit anyway?`)) {
        return;
      }
    }

    setIsSubmitting(true);
    try {
      // Calculate score locally for immediate feedback
      let correctCount = 0;
      questions.forEach((q) => {
        if (answers[q.id] === q.correctAnswer) {
          correctCount++;
        }
      });

      const score = Math.round((correctCount / totalQuestions) * 100);
      const passed = score >= (quiz.passingScore || 70);

      // Submit to backend
      await onSubmit(answers);

      // Show results
      setResults({
        score,
        passed,
        correctCount,
        totalQuestions,
      });
      setShowResults(true);
    } catch (error) {
      console.error("Error submitting quiz:", error);
      alert("Failed to submit quiz. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentQuestionIndex(0);
    setShowResults(false);
    setResults(null);
  };

  if (showResults && results) {
    return (
      <Card data-testid="quiz-results">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">{quiz.title}</CardTitle>
              <CardDescription>Quiz Results</CardDescription>
            </div>
            {results.passed ? (
              <Trophy className="h-12 w-12 text-yellow-500" data-testid="icon-passed" />
            ) : (
              <AlertCircle className="h-12 w-12 text-destructive" data-testid="icon-failed" />
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center space-y-4">
            <div>
              <div className="text-6xl font-bold" data-testid="text-score">
                {results.score}%
              </div>
              <p className="text-muted-foreground">Your Score</p>
            </div>

            <div className="flex justify-center gap-8">
              <div className="text-center">
                <div className="text-2xl font-semibold text-green-600" data-testid="text-correct">
                  {results.correctCount}
                </div>
                <p className="text-sm text-muted-foreground">Correct</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-semibold text-destructive" data-testid="text-incorrect">
                  {results.totalQuestions - results.correctCount}
                </div>
                <p className="text-sm text-muted-foreground">Incorrect</p>
              </div>
            </div>

            <Alert variant={results.passed ? "default" : "destructive"}>
              <AlertDescription className="text-center font-medium">
                {results.passed ? (
                  <>
                    <CheckCircle className="h-4 w-4 inline mr-2" />
                    Congratulations! You passed this quiz.
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 inline mr-2" />
                    You need {quiz.passingScore}% to pass. Keep studying and try again!
                  </>
                )}
              </AlertDescription>
            </Alert>
          </div>

          {/* Review answers */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Review Answers</h3>
            {questions.map((question, index) => {
              const userAnswer = answers[question.id];
              const isCorrect = userAnswer === question.correctAnswer;

              return (
                <Card key={question.id} className="border-l-4" style={{ borderLeftColor: isCorrect ? 'green' : 'red' }}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <CardTitle className="text-base">
                        Question {index + 1}: {question.question}
                      </CardTitle>
                      {isCorrect ? (
                        <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                      ) : (
                        <XCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {question.options.map((option, optIndex) => (
                      <div
                        key={optIndex}
                        className={`p-3 rounded-lg ${
                          optIndex === question.correctAnswer
                            ? 'bg-green-100 dark:bg-green-900/20'
                            : userAnswer === optIndex
                            ? 'bg-red-100 dark:bg-red-900/20'
                            : 'bg-muted'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{option}</span>
                          {optIndex === question.correctAnswer && (
                            <Badge variant="default">Correct</Badge>
                          )}
                          {userAnswer === optIndex && optIndex !== question.correctAnswer && (
                            <Badge variant="destructive">Your Answer</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                    {question.explanation && (
                      <Alert>
                        <BookOpen className="h-4 w-4" />
                        <AlertDescription>{question.explanation}</AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {previousAttempts.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold">Previous Attempts</h3>
              <div className="space-y-2">
                {previousAttempts.map((attempt, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">Attempt {previousAttempts.length - index}</span>
                      {attempt.passed && <CheckCircle className="h-4 w-4 text-green-600" />}
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold">{attempt.score}%</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(attempt.attemptedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={handleRetry} className="w-full" data-testid="button-retry-quiz">
            Try Again
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quiz header */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{quiz.title}</CardTitle>
          {quiz.description && <CardDescription>{quiz.description}</CardDescription>}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span>
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </span>
            <span>
              Answered: {answeredCount}/{totalQuestions}
            </span>
          </div>
          <Progress value={progress} data-testid="progress-quiz" />
        </CardContent>
      </Card>

      {/* Current question */}
      <Card data-testid={`question-${currentQuestionIndex}`}>
        <CardHeader>
          <CardTitle>Question {currentQuestionIndex + 1}</CardTitle>
          <CardDescription className="text-base text-foreground mt-2">
            {currentQuestion.question}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={answers[currentQuestion.id]?.toString()}
            onValueChange={(value) => handleAnswerSelect(currentQuestion.id, parseInt(value))}
          >
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-3 p-4 rounded-lg border hover-elevate cursor-pointer"
                  onClick={() => handleAnswerSelect(currentQuestion.id, index)}
                  data-testid={`option-${index}`}
                >
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            data-testid="button-previous"
          >
            Previous
          </Button>
          <div className="flex gap-2">
            {currentQuestionIndex === totalQuestions - 1 ? (
              <Button
                onClick={handleSubmitQuiz}
                disabled={isSubmitting}
                data-testid="button-submit-quiz"
              >
                {isSubmitting ? "Submitting..." : "Submit Quiz"}
              </Button>
            ) : (
              <Button onClick={handleNext} data-testid="button-next">
                Next
              </Button>
            )}
          </div>
        </CardFooter>
      </Card>

      {/* Question navigation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Question Navigator</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {questions.map((q, index) => (
              <Button
                key={q.id}
                variant={currentQuestionIndex === index ? "default" : answers[q.id] !== undefined ? "secondary" : "outline"}
                size="sm"
                onClick={() => setCurrentQuestionIndex(index)}
                data-testid={`nav-question-${index + 1}`}
              >
                {index + 1}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
