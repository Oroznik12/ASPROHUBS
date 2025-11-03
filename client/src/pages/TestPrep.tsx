import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { QuizQuestion } from "@/components/QuizQuestion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Trophy, Clock, Target } from "lucide-react";

export default function TestPrep() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showResults, setShowResults] = useState(false);

  //todo: remove mock functionality - test prep questions
  const questions = [
    {
      question: "Which process group involves defining and refining objectives?",
      options: [
        "Initiating",
        "Planning",
        "Executing",
        "Monitoring and Controlling",
      ],
      correctAnswer: 1,
      explanation: "The Planning process group involves defining and refining project objectives and planning the course of action.",
    },
    {
      question: "What is the purpose of a Work Breakdown Structure (WBS)?",
      options: [
        "To assign tasks to team members",
        "To decompose project deliverables into smaller components",
        "To track project costs",
        "To manage stakeholder expectations",
      ],
      correctAnswer: 1,
      explanation: "The WBS hierarchically decomposes the project scope into smaller, manageable components called work packages.",
    },
    {
      question: "Which document is created during project closure?",
      options: [
        "Project Charter",
        "Risk Register",
        "Lessons Learned",
        "Resource Calendar",
      ],
      correctAnswer: 2,
      explanation: "Lessons Learned documentation is created during project closure to capture knowledge for future projects.",
    },
  ];

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResults(true);
      console.log("Test completed");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" data-testid="text-testprep-title">
            PMP Exam Preparation
          </h1>
          <p className="text-muted-foreground" data-testid="text-testprep-subtitle">
            Practice questions to prepare for your certification exam
          </p>
        </div>

        {!showResults ? (
          <>
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground" data-testid="text-progress">
                  Question {currentQuestion + 1} of {questions.length}
                </span>
                <span className="text-sm font-medium" data-testid="text-progress-percent">
                  {Math.round(((currentQuestion + 1) / questions.length) * 100)}%
                </span>
              </div>
              <Progress value={((currentQuestion + 1) / questions.length) * 100} />
            </div>

            <QuizQuestion
              {...questions[currentQuestion]}
              id={`prep-${currentQuestion}`}
            />

            <div className="mt-6 flex justify-end">
              <Button onClick={handleNext} data-testid="button-next-question">
                {currentQuestion < questions.length - 1 ? "Next Question" : "Finish Test"}
              </Button>
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <Card className="border-chart-3">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-chart-3/20 flex items-center justify-center">
                    <Trophy className="h-6 w-6 text-chart-3" />
                  </div>
                  <div>
                    <CardTitle data-testid="text-results-title">Test Completed!</CardTitle>
                    <p className="text-sm text-muted-foreground" data-testid="text-results-subtitle">
                      Great job on completing the practice test
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-md bg-muted">
                    <div className="flex items-center gap-2 mb-1">
                      <Target className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Score</span>
                    </div>
                    <p className="text-2xl font-bold" data-testid="text-score">85%</p>
                  </div>
                  <div className="p-4 rounded-md bg-muted">
                    <div className="flex items-center gap-2 mb-1">
                      <Trophy className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Correct</span>
                    </div>
                    <p className="text-2xl font-bold" data-testid="text-correct">
                      {Math.floor(questions.length * 0.85)}/{questions.length}
                    </p>
                  </div>
                  <div className="p-4 rounded-md bg-muted">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Time</span>
                    </div>
                    <p className="text-2xl font-bold" data-testid="text-time">8:45</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setCurrentQuestion(0);
                  setShowResults(false);
                  console.log("Restart test");
                }}
                data-testid="button-retry"
              >
                Try Again
              </Button>
              <Button className="flex-1" data-testid="button-continue">
                Continue Learning
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
