import { QuizQuestion } from "../QuizQuestion";

export default function QuizQuestionExample() {
  return (
    <div className="p-4 max-w-2xl">
      <QuizQuestion
        question="What is the primary role of a project manager?"
        options={[
          "To perform all project tasks",
          "To lead and manage the project team to achieve objectives",
          "To approve the project budget",
          "To hire team members",
        ]}
        correctAnswer={1}
        explanation="A project manager's primary role is to lead and manage the project team, ensuring objectives are met within constraints."
      />
    </div>
  );
}
