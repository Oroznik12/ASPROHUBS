// Integration: blueprint:javascript_log_in_with_replit, blueprint:javascript_stripe
import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { enrollments } from "@shared/schema";
import { setupAuth, isAuthenticated, isAdmin } from "./replitAuth";
import Stripe from "stripe";
import { insertCourseSchema, insertLessonSchema, insertQuizSchema, insertQuestionSchema, insertAssignmentSchema } from "@shared/schema";

// Initialize Stripe if keys are available
let stripe: Stripe | null = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2025-08-27.basil",
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Course routes
  app.get("/api/courses", async (req, res) => {
    try {
      const courses = req.isAuthenticated()
        ? await storage.getAllCourses()
        : await storage.getPublishedCourses();
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get("/api/courses/:id", async (req, res) => {
    try {
      const course = await storage.getCourse(req.params.id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(course);
    } catch (error) {
      console.error("Error fetching course:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  app.post("/api/courses", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const courseData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse(courseData);
      res.json(course);
    } catch (error: any) {
      console.error("Error creating course:", error);
      res.status(400).json({ message: error.message || "Failed to create course" });
    }
  });

  app.patch("/api/courses/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const course = await storage.updateCourse(req.params.id, req.body);
      res.json(course);
    } catch (error) {
      console.error("Error updating course:", error);
      res.status(400).json({ message: "Failed to update course" });
    }
  });

  app.delete("/api/courses/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteCourse(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting course:", error);
      res.status(400).json({ message: "Failed to delete course" });
    }
  });

  // Lesson routes
  app.get("/api/courses/:courseId/lessons", async (req, res) => {
    try {
      const lessons = await storage.getCourseLessons(req.params.courseId);
      res.json(lessons);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });

  app.post("/api/lessons", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const lessonData = insertLessonSchema.parse(req.body);
      const lesson = await storage.createLesson(lessonData);
      res.json(lesson);
    } catch (error: any) {
      console.error("Error creating lesson:", error);
      res.status(400).json({ message: error.message || "Failed to create lesson" });
    }
  });

  app.patch("/api/lessons/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const lesson = await storage.updateLesson(req.params.id, req.body);
      res.json(lesson);
    } catch (error) {
      console.error("Error updating lesson:", error);
      res.status(400).json({ message: "Failed to update lesson" });
    }
  });

  app.delete("/api/lessons/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteLesson(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting lesson:", error);
      res.status(400).json({ message: "Failed to delete lesson" });
    }
  });

  // Quiz routes
  app.get("/api/courses/:courseId/quizzes", async (req, res) => {
    try {
      const quizzes = await storage.getCourseQuizzes(req.params.courseId);
      res.json(quizzes);
    } catch (error) {
      console.error("Error fetching quizzes:", error);
      res.status(500).json({ message: "Failed to fetch quizzes" });
    }
  });

  app.get("/api/quizzes/:quizId/questions", async (req, res) => {
    try {
      const questions = await storage.getQuizQuestions(req.params.quizId);
      res.json(questions);
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.post("/api/quizzes", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const quizData = insertQuizSchema.parse(req.body);
      const quiz = await storage.createQuiz(quizData);
      res.json(quiz);
    } catch (error: any) {
      console.error("Error creating quiz:", error);
      res.status(400).json({ message: error.message || "Failed to create quiz" });
    }
  });

  app.post("/api/questions", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const questionData = insertQuestionSchema.parse(req.body);
      const question = await storage.createQuestion(questionData);
      res.json(question);
    } catch (error: any) {
      console.error("Error creating question:", error);
      res.status(400).json({ message: error.message || "Failed to create question" });
    }
  });

  app.patch("/api/quizzes/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const quiz = await storage.updateQuiz(req.params.id, req.body);
      res.json(quiz);
    } catch (error) {
      console.error("Error updating quiz:", error);
      res.status(400).json({ message: "Failed to update quiz" });
    }
  });

  app.delete("/api/quizzes/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteQuiz(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting quiz:", error);
      res.status(400).json({ message: "Failed to delete quiz" });
    }
  });

  app.patch("/api/questions/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const question = await storage.updateQuestion(req.params.id, req.body);
      res.json(question);
    } catch (error) {
      console.error("Error updating question:", error);
      res.status(400).json({ message: "Failed to update question" });
    }
  });

  app.delete("/api/questions/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteQuestion(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting question:", error);
      res.status(400).json({ message: "Failed to delete question" });
    }
  });

  // Assignment routes
  app.get("/api/courses/:courseId/assignments", async (req, res) => {
    try {
      const assignments = await storage.getCourseAssignments(req.params.courseId);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching assignments:", error);
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  app.post("/api/assignments", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const assignmentData = insertAssignmentSchema.parse(req.body);
      const assignment = await storage.createAssignment(assignmentData);
      res.json(assignment);
    } catch (error: any) {
      console.error("Error creating assignment:", error);
      res.status(400).json({ message: error.message || "Failed to create assignment" });
    }
  });

  app.patch("/api/assignments/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const assignment = await storage.updateAssignment(req.params.id, req.body);
      res.json(assignment);
    } catch (error) {
      console.error("Error updating assignment:", error);
      res.status(400).json({ message: "Failed to update assignment" });
    }
  });

  app.delete("/api/assignments/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteAssignment(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting assignment:", error);
      res.status(400).json({ message: "Failed to delete assignment" });
    }
  });

  // Training Session routes
  // Public - get upcoming sessions for a course
  app.get("/api/courses/:courseId/training-sessions/upcoming", async (req, res) => {
    try {
      const sessions = await storage.getUpcomingTrainingSessions(req.params.courseId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching upcoming training sessions:", error);
      res.status(500).json({ message: "Failed to fetch training sessions" });
    }
  });

  // Admin - get all sessions for a course
  app.get("/api/courses/:courseId/training-sessions", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const sessions = await storage.getCourseTrainingSessions(req.params.courseId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching training sessions:", error);
      res.status(500).json({ message: "Failed to fetch training sessions" });
    }
  });

  app.get("/api/training-sessions/:id", async (req, res) => {
    try {
      const session = await storage.getTrainingSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Training session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Error fetching training session:", error);
      res.status(500).json({ message: "Failed to fetch training session" });
    }
  });

  app.post("/api/training-sessions", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const session = await storage.createTrainingSession(req.body);
      res.json(session);
    } catch (error: any) {
      console.error("Error creating training session:", error);
      res.status(400).json({ message: error.message || "Failed to create training session" });
    }
  });

  app.patch("/api/training-sessions/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const session = await storage.updateTrainingSession(req.params.id, req.body);
      res.json(session);
    } catch (error) {
      console.error("Error updating training session:", error);
      res.status(400).json({ message: "Failed to update training session" });
    }
  });

  app.delete("/api/training-sessions/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteTrainingSession(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting training session:", error);
      res.status(400).json({ message: "Failed to delete training session" });
    }
  });

  // User enrollment in training session
  app.post("/api/training-sessions/:id/enroll", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessionId = req.params.id;
      
      // Check if session is available
      const session = await storage.getTrainingSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Training session not found" });
      }
      if ((session.enrolledCount ?? 0) >= session.capacity) {
        return res.status(400).json({ message: "Training session is full" });
      }
      
      const enrollment = await storage.enrollInTrainingSession(userId, sessionId);
      res.json(enrollment);
    } catch (error: any) {
      console.error("Error enrolling in training session:", error);
      res.status(400).json({ message: error.message || "Failed to enroll in training session" });
    }
  });

  // Get user's training session enrollments
  app.get("/api/training-sessions/my/enrollments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const enrollments = await storage.getUserTrainingSessionEnrollments(userId);
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching user training session enrollments:", error);
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  // Enrollment routes
  app.get("/api/enrollments/my", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const enrollments = await storage.getUserEnrollments(userId);
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  app.post("/api/enrollments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { courseId } = req.body;
      
      const enrollment = await storage.createEnrollment({
        userId,
        courseId,
      });
      res.json(enrollment);
    } catch (error) {
      console.error("Error creating enrollment:", error);
      res.status(400).json({ message: "Failed to enroll in course" });
    }
  });

  // Progress tracking routes
  app.post("/api/lessons/:lessonId/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.markLessonComplete(userId, req.params.lessonId);
      res.json(progress);
    } catch (error) {
      console.error("Error marking lesson complete:", error);
      res.status(400).json({ message: "Failed to mark lesson complete" });
    }
  });

  app.post("/api/quizzes/:quizId/submit", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { answers, score, passed } = req.body;
      
      const attempt = await storage.createQuizAttempt(
        userId,
        req.params.quizId,
        score,
        passed,
        answers
      );
      res.json(attempt);
    } catch (error) {
      console.error("Error submitting quiz:", error);
      res.status(400).json({ message: "Failed to submit quiz" });
    }
  });

  app.get("/api/users/:userId/assignments/:assignmentId/submission", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Security check: users can only fetch their own submissions
      if (userId !== req.params.userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const submission = await storage.getUserAssignmentSubmission(userId, req.params.assignmentId);
      if (!submission) {
        return res.status(404).json({ message: "No submission found" });
      }
      res.json(submission);
    } catch (error) {
      console.error("Error fetching assignment submission:", error);
      res.status(500).json({ message: "Failed to fetch submission" });
    }
  });

  app.post("/api/assignments/:assignmentId/submit", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { content, fileUrl } = req.body;
      
      const submission = await storage.createAssignmentSubmission({
        userId,
        assignmentId: req.params.assignmentId,
        content,
        fileUrl,
      });
      res.json(submission);
    } catch (error) {
      console.error("Error submitting assignment:", error);
      res.status(400).json({ message: "Failed to submit assignment" });
    }
  });

  app.patch("/api/assignment-submissions/:id/grade", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { score, feedback } = req.body;
      const submission = await storage.gradeAssignment(req.params.id, score, feedback);
      res.json(submission);
    } catch (error) {
      console.error("Error grading assignment:", error);
      res.status(400).json({ message: "Failed to grade assignment" });
    }
  });

  // Certificate routes
  app.post("/api/courses/:courseId/issue-certificate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { courseId } = req.params;
      
      // Check if user has completed the course (100% progress)
      const enrollment = await storage.getEnrollment(userId, courseId);
      if (!enrollment) {
        return res.status(404).json({ message: "Enrollment not found" });
      }
      
      if (enrollment.progress < 100) {
        return res.status(400).json({ message: "Course not completed yet" });
      }
      
      const updatedEnrollment = await storage.issueCertificate(userId, courseId);
      res.json(updatedEnrollment);
    } catch (error) {
      console.error("Error issuing certificate:", error);
      res.status(500).json({ message: "Failed to issue certificate" });
    }
  });

  // Admin routes
  app.get("/api/admin/users", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch("/api/admin/users/:id/role", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { role } = req.body;
      const user = await storage.updateUserRole(req.params.id, role);
      res.json(user);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(400).json({ message: "Failed to update user role" });
    }
  });

  app.get("/api/admin/analytics", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const [users, courses, allEnrollments] = await Promise.all([
        storage.getAllUsers(),
        storage.getAllCourses(),
        db.select().from(enrollments),
      ]);

      const totalStudents = users.filter(u => u.role === "student").length;
      const totalAdmins = users.filter(u => u.role === "admin").length;
      const totalCourses = courses.length;
      const publishedCourses = courses.filter(c => c.isPublished).length;

      // Enrollments this month
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const enrollmentsThisMonth = allEnrollments.filter(e => 
        e.enrolledAt && new Date(e.enrolledAt) >= firstDayOfMonth
      ).length;

      // Completed courses
      const completedEnrollments = allEnrollments.filter(e => e.progress === 100).length;

      // Revenue calculation (total from completed payments)
      const paidEnrollments = allEnrollments.filter(e => e.paymentStatus === "completed");
      const enrollmentsWithCourses = await Promise.all(
        paidEnrollments.map(async (e) => ({
          ...e,
          course: await storage.getCourse(e.courseId),
        }))
      );
      const totalRevenue = enrollmentsWithCourses.reduce((sum, e) => {
        return sum + (e.course ? parseFloat(e.course.price) : 0);
      }, 0);

      // Monthly enrollment trend (last 6 months)
      const monthlyTrend = [];
      for (let i = 5; i >= 0; i--) {
        const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
        const count = allEnrollments.filter(e => {
          const enrolledDate = e.enrolledAt ? new Date(e.enrolledAt) : null;
          return enrolledDate && enrolledDate >= monthStart && enrolledDate <= monthEnd;
        }).length;
        
        monthlyTrend.push({
          month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          enrollments: count,
        });
      }

      // Top courses by enrollment
      const courseEnrollmentCounts = new Map<string, number>();
      allEnrollments.forEach(e => {
        courseEnrollmentCounts.set(e.courseId, (courseEnrollmentCounts.get(e.courseId) || 0) + 1);
      });

      const topCourses = await Promise.all(
        Array.from(courseEnrollmentCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(async ([courseId, count]) => ({
            course: await storage.getCourse(courseId),
            enrollments: count,
          }))
      );

      res.json({
        metrics: {
          totalStudents,
          totalAdmins,
          totalCourses,
          publishedCourses,
          enrollmentsThisMonth,
          completedEnrollments,
          totalRevenue: totalRevenue.toFixed(2),
        },
        trends: {
          monthlyEnrollments: monthlyTrend,
        },
        topCourses: topCourses.filter(t => t.course),
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Enrollment routes
  app.get("/api/enrollments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const enrollments = await storage.getUserEnrollments(userId);
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  app.get("/api/enrollments/check/:courseId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const enrollment = await storage.getEnrollment(userId, req.params.courseId);
      res.json({ enrolled: !!enrollment, enrollment });
    } catch (error) {
      console.error("Error checking enrollment:", error);
      res.status(500).json({ message: "Failed to check enrollment" });
    }
  });

  app.post("/api/enrollments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { courseId } = req.body;
      
      // Check if already enrolled
      const existing = await storage.getEnrollment(userId, courseId);
      if (existing) {
        return res.status(400).json({ message: "Already enrolled in this course" });
      }

      const enrollment = await storage.createEnrollment({
        userId,
        courseId,
        progress: 0,
        paymentStatus: "pending",
      });
      res.json(enrollment);
    } catch (error: any) {
      console.error("Error creating enrollment:", error);
      res.status(400).json({ message: error.message || "Failed to create enrollment" });
    }
  });

  // Progress tracking routes
  app.put("/api/lesson-progress/:lessonId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const lessonId = req.params.lessonId;
      const progress = await storage.markLessonComplete(userId, lessonId);
      
      // Update overall course progress
      const lesson = await storage.getLesson(lessonId);
      if (lesson) {
        await storage.updateCourseProgress(userId, lesson.courseId);
      }
      
      res.json(progress);
    } catch (error) {
      console.error("Error updating lesson progress:", error);
      res.status(400).json({ message: "Failed to update progress" });
    }
  });

  app.get("/api/lesson-progress/:lessonId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.getLessonProgress(userId, req.params.lessonId);
      res.json(progress || { completed: false });
    } catch (error) {
      console.error("Error fetching lesson progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  // Stripe payment routes
  if (stripe) {
    app.post("/api/create-checkout-session", isAuthenticated, async (req: any, res) => {
      try {
        const { courseId } = req.body;
        const userId = req.user.claims.sub;
        
        // Get course details
        const course = await storage.getCourse(courseId);
        if (!course) {
          return res.status(404).json({ message: "Course not found" });
        }

        // Check if already enrolled
        const existing = await storage.getEnrollment(userId, courseId);
        if (existing && existing.paymentStatus === "completed") {
          return res.status(400).json({ message: "Already enrolled in this course" });
        }

        // Create or get pending enrollment
        let enrollment = existing;
        if (!enrollment) {
          enrollment = await storage.createEnrollment({
            userId,
            courseId,
            progress: 0,
            paymentStatus: "pending",
          });
        }

        // Create Stripe checkout session
        const session = await stripe!.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: "usd",
                product_data: {
                  name: course.title,
                  description: course.description,
                  images: course.imageUrl ? [course.imageUrl] : [],
                },
                unit_amount: Math.round(parseFloat(course.price) * 100),
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          success_url: `${process.env.REPLIT_DEV_DOMAIN || 'http://localhost:5000'}/courses/${courseId}?payment=success`,
          cancel_url: `${process.env.REPLIT_DEV_DOMAIN || 'http://localhost:5000'}/courses/${courseId}?payment=cancelled`,
          metadata: {
            userId,
            courseId,
          },
        });

        res.json({ sessionId: session.id, url: session.url });
      } catch (error: any) {
        console.error("Error creating checkout session:", error);
        res.status(500).json({ message: "Error creating checkout session: " + error.message });
      }
    });

    app.post("/api/webhook", async (req, res) => {
      const sig = req.headers["stripe-signature"] as string;
      
      try {
        const event = stripe!.webhooks.constructEvent(
          req.body,
          sig,
          process.env.STRIPE_WEBHOOK_SECRET || ""
        );

        if (event.type === "checkout.session.completed") {
          const session = event.data.object as any;
          const { userId, courseId } = session.metadata;

          // Update or create enrollment with completed payment
          const existing = await storage.getEnrollment(userId, courseId);
          if (existing) {
            await storage.updateEnrollmentPayment(existing.id, "completed", session.payment_intent);
          } else {
            await storage.createEnrollment({
              userId,
              courseId,
              progress: 0,
              paymentStatus: "completed",
              stripePaymentId: session.payment_intent,
            });
          }
        }

        res.json({ received: true });
      } catch (error: any) {
        console.error("Webhook error:", error);
        res.status(400).send(`Webhook Error: ${error.message}`);
      }
    });
  }

  const httpServer = createServer(app);
  return httpServer;
}
