import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle } from "lucide-react";

interface QuizQuestionProps {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  id?: string;
}

export function QuizQuestion({ question, options, correctAnswer, explanation, id }: QuizQuestionProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
    console.log("Quiz submitted:", { question, selectedAnswer, correct: parseInt(selectedAnswer) === correctAnswer });
  };

  const isCorrect = submitted && parseInt(selectedAnswer) === correctAnswer;
  const isWrong = submitted && selectedAnswer && parseInt(selectedAnswer) !== correctAnswer;

  return (
    <Card data-testid={id ? `card-quiz-${id}` : undefined}>
      <CardHeader>
        <CardTitle className="text-lg" data-testid={id ? `text-question-${id}` : undefined}>
          {question}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer} disabled={submitted}>
          {options.map((option, index) => {
            const optionId = `option-${index}`;
            const showCorrect = submitted && index === correctAnswer;
            const showWrong = submitted && selectedAnswer === String(index) && index !== correctAnswer;

            return (
              <div
                key={index}
                className={`flex items-center space-x-2 p-3 rounded-md border ${
                  showCorrect
                    ? "bg-chart-3/10 border-chart-3"
                    : showWrong
                    ? "bg-destructive/10 border-destructive"
                    : "hover-elevate"
                }`}
                data-testid={id ? `option-${id}-${index}` : undefined}
              >
                <RadioGroupItem value={String(index)} id={optionId} />
                <Label htmlFor={optionId} className="flex-1 cursor-pointer">
                  {option}
                </Label>
                {showCorrect && <CheckCircle className="h-5 w-5 text-chart-3" />}
                {showWrong && <XCircle className="h-5 w-5 text-destructive" />}
              </div>
            );
          })}
        </RadioGroup>

        {!submitted ? (
          <Button
            onClick={handleSubmit}
            disabled={!selectedAnswer}
            className="w-full"
            data-testid={id ? `button-submit-${id}` : "button-submit-quiz"}
          >
            Submit Answer
          </Button>
        ) : (
          <div
            className={`p-4 rounded-md ${
              isCorrect ? "bg-chart-3/10 text-chart-3" : "bg-destructive/10 text-destructive"
            }`}
            data-testid={id ? `result-${id}` : undefined}
          >
            <p className="font-medium flex items-center gap-2">
              {isCorrect ? (
                <>
                  <CheckCircle className="h-5 w-5" />
                  Correct!
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5" />
                  Incorrect
                </>
              )}
            </p>
            {explanation && <p className="mt-2 text-sm text-foreground/80">{explanation}</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
