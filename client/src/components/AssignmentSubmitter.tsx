import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, Clock, FileText, Upload } from "lucide-react";
import type { Assignment, AssignmentSubmission } from "@shared/schema";
import { format } from "date-fns";

interface AssignmentSubmitterProps {
  assignment: Assignment;
  existingSubmission?: AssignmentSubmission;
  onSubmit: (content: string) => Promise<void>;
}

export function AssignmentSubmitter({ assignment, existingSubmission, onSubmit }: AssignmentSubmitterProps) {
  const [content, setContent] = useState(existingSubmission?.content || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim()) {
      alert("Please enter your assignment submission");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(content);
      alert("Assignment submitted successfully!");
    } catch (error) {
      console.error("Error submitting assignment:", error);
      alert("Failed to submit assignment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isOverdue = assignment.dueDate && new Date(assignment.dueDate) < new Date();
  const hasSubmission = !!existingSubmission;

  return (
    <Card data-testid={`assignment-${assignment.id}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-xl">{assignment.title}</CardTitle>
            <CardDescription className="mt-2">{assignment.description}</CardDescription>
          </div>
          <FileText className="h-8 w-8 text-muted-foreground flex-shrink-0" />
        </div>
        
        <div className="flex flex-wrap gap-2 mt-4">
          {assignment.dueDate && (
            <Badge variant={isOverdue ? "destructive" : "secondary"}>
              <Clock className="h-3 w-3 mr-1" />
              Due: {format(new Date(assignment.dueDate), "MMM dd, yyyy")}
            </Badge>
          )}
          {assignment.maxScore && (
            <Badge variant="outline">
              Max Score: {assignment.maxScore} points
            </Badge>
          )}
          {hasSubmission && (
            <Badge variant="default">
              <CheckCircle className="h-3 w-3 mr-1" />
              Submitted
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {hasSubmission && existingSubmission.score !== null && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="font-semibold">
                Graded: {existingSubmission.score}/{assignment.maxScore} points
              </div>
              {existingSubmission.feedback && (
                <div className="mt-2 text-sm">
                  <strong>Feedback:</strong> {existingSubmission.feedback}
                </div>
              )}
              {existingSubmission.gradedAt && existingSubmission.gradedAt !== null && (
                <div className="text-xs text-muted-foreground mt-1">
                  Graded on {format(new Date(existingSubmission.gradedAt), "MMM dd, yyyy 'at' h:mm a")}
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}

        {hasSubmission && !existingSubmission.score && (
          <Alert>
            <AlertDescription>
              <div className="font-semibold">Submission Pending Review</div>
              <div className="text-sm mt-1">
                Submitted on {format(new Date(existingSubmission.submittedAt), "MMM dd, yyyy 'at' h:mm a")}
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <Label htmlFor="assignment-content">Your Submission</Label>
          <Textarea
            id="assignment-content"
            placeholder="Write your assignment submission here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            className="resize-none"
            data-testid="textarea-assignment-content"
            disabled={hasSubmission && existingSubmission.score !== null}
          />
          <p className="text-sm text-muted-foreground">
            {content.length} characters
          </p>
        </div>

        {/* Future file upload feature placeholder */}
        <div className="border-2 border-dashed rounded-lg p-6 text-center bg-muted/20">
          <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            File upload feature coming soon
          </p>
        </div>

        {isOverdue && !hasSubmission && (
          <Alert variant="destructive">
            <AlertDescription>
              This assignment is overdue. Late submissions may receive reduced credit.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>

      <CardFooter className="flex justify-between">
        {hasSubmission ? (
          <>
            <div className="text-sm text-muted-foreground">
              {existingSubmission.score !== null
                ? "Graded - No resubmission allowed"
                : "Submitted - Waiting for grade"}
            </div>
            {!existingSubmission.score && (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                data-testid="button-resubmit-assignment"
              >
                {isSubmitting ? "Updating..." : "Update Submission"}
              </Button>
            )}
          </>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !content.trim()}
            className="ml-auto"
            data-testid="button-submit-assignment"
          >
            {isSubmitting ? "Submitting..." : "Submit Assignment"}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
