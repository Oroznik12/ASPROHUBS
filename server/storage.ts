// Integration: blueprint:javascript_log_in_with_replit
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";
import {
  users,
  courses,
  lessons,
  quizzes,
  questions,
  assignments,
  trainingSessions,
  trainingSessionEnrollments,
  enrollments,
  lessonProgress,
  quizAttempts,
  assignmentSubmissions,
  type User,
  type UpsertUser,
  type Course,
  type InsertCourse,
  type Lesson,
  type InsertLesson,
  type Quiz,
  type InsertQuiz,
  type Question,
  type InsertQuestion,
  type Assignment,
  type InsertAssignment,
  type TrainingSession,
  type InsertTrainingSession,
  type TrainingSessionEnrollment,
  type InsertTrainingSessionEnrollment,
  type Enrollment,
  type InsertEnrollment,
  type LessonProgress,
  type QuizAttempt,
  type AssignmentSubmission,
  type InsertAssignmentSubmission,
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserRole(id: string, role: "student" | "admin"): Promise<User>;
  
  // Course operations
  getAllCourses(): Promise<Course[]>;
  getPublishedCourses(): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course>;
  deleteCourse(id: string): Promise<void>;
  
  // Lesson operations
  getCourseLessons(courseId: string): Promise<Lesson[]>;
  getLesson(id: string): Promise<Lesson | undefined>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: string, lesson: Partial<InsertLesson>): Promise<Lesson>;
  deleteLesson(id: string): Promise<void>;
  
  // Quiz operations
  getCourseQuizzes(courseId: string): Promise<Quiz[]>;
  getQuiz(id: string): Promise<Quiz | undefined>;
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  updateQuiz(id: string, quiz: Partial<InsertQuiz>): Promise<Quiz>;
  deleteQuiz(id: string): Promise<void>;
  
  // Question operations
  getQuizQuestions(quizId: string): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  updateQuestion(id: string, question: Partial<InsertQuestion>): Promise<Question>;
  deleteQuestion(id: string): Promise<void>;
  
  // Assignment operations
  getCourseAssignments(courseId: string): Promise<Assignment[]>;
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  updateAssignment(id: string, assignment: Partial<InsertAssignment>): Promise<Assignment>;
  deleteAssignment(id: string): Promise<void>;
  
  // Training Session operations
  getCourseTrainingSessions(courseId: string): Promise<TrainingSession[]>;
  getUpcomingTrainingSessions(courseId: string): Promise<TrainingSession[]>;
  getTrainingSession(id: string): Promise<TrainingSession | undefined>;
  createTrainingSession(session: InsertTrainingSession): Promise<TrainingSession>;
  updateTrainingSession(id: string, session: Partial<InsertTrainingSession>): Promise<TrainingSession>;
  deleteTrainingSession(id: string): Promise<void>;
  enrollInTrainingSession(userId: string, sessionId: string): Promise<TrainingSessionEnrollment>;
  getUserTrainingSessionEnrollments(userId: string): Promise<(TrainingSessionEnrollment & { trainingSession: TrainingSession & { course: Course } })[]>;
  
  // Enrollment operations
  getUserEnrollments(userId: string): Promise<(Enrollment & { course: Course })[]>;
  getCourseEnrollments(courseId: string): Promise<(Enrollment & { user: User })[]>;
  getEnrollment(userId: string, courseId: string): Promise<Enrollment | undefined>;
  createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment>;
  updateEnrollmentProgress(id: string, progress: number): Promise<Enrollment>;
  updateEnrollmentPayment(id: string, status: string, paymentId: string): Promise<Enrollment>;
  updateCourseProgress(userId: string, courseId: string): Promise<void>;
  
  // Progress tracking
  getUserLessonProgress(userId: string, lessonId: string): Promise<LessonProgress | undefined>;
  getLessonProgress(userId: string, lessonId: string): Promise<LessonProgress | undefined>;
  markLessonComplete(userId: string, lessonId: string): Promise<LessonProgress>;
  getUserQuizAttempts(userId: string, quizId: string): Promise<QuizAttempt[]>;
  createQuizAttempt(userId: string, quizId: string, score: number, passed: boolean, answers: Record<string, number>): Promise<QuizAttempt>;
  getUserAssignmentSubmission(userId: string, assignmentId: string): Promise<AssignmentSubmission | undefined>;
  createAssignmentSubmission(submission: InsertAssignmentSubmission): Promise<AssignmentSubmission>;
  gradeAssignment(id: string, score: number, feedback: string): Promise<AssignmentSubmission>;
  
  // Certificate operations
  issueCertificate(userId: string, courseId: string): Promise<Enrollment>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserRole(id: string, role: "student" | "admin"): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Course operations
  async getAllCourses(): Promise<Course[]> {
    return await db.select().from(courses).orderBy(desc(courses.createdAt));
  }

  async getPublishedCourses(): Promise<Course[]> {
    return await db.select().from(courses)
      .where(eq(courses.isPublished, true))
      .orderBy(desc(courses.createdAt));
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async createCourse(courseData: InsertCourse): Promise<Course> {
    const [course] = await db.insert(courses).values(courseData).returning();
    return course;
  }

  async updateCourse(id: string, courseData: Partial<InsertCourse>): Promise<Course> {
    const [course] = await db
      .update(courses)
      .set({ ...courseData, updatedAt: new Date() })
      .where(eq(courses.id, id))
      .returning();
    return course;
  }

  async deleteCourse(id: string): Promise<void> {
    await db.delete(courses).where(eq(courses.id, id));
  }

  // Lesson operations
  async getCourseLessons(courseId: string): Promise<Lesson[]> {
    return await db.select().from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(lessons.orderIndex);
  }

  async getLesson(id: string): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }

  async createLesson(lessonData: InsertLesson): Promise<Lesson> {
    const [lesson] = await db.insert(lessons).values(lessonData).returning();
    return lesson;
  }

  async updateLesson(id: string, lessonData: Partial<InsertLesson>): Promise<Lesson> {
    const [lesson] = await db
      .update(lessons)
      .set(lessonData)
      .where(eq(lessons.id, id))
      .returning();
    return lesson;
  }

  async deleteLesson(id: string): Promise<void> {
    await db.delete(lessons).where(eq(lessons.id, id));
  }

  // Quiz operations
  async getCourseQuizzes(courseId: string): Promise<Quiz[]> {
    return await db.select().from(quizzes).where(eq(quizzes.courseId, courseId));
  }

  async getQuiz(id: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id));
    return quiz;
  }

  async createQuiz(quizData: InsertQuiz): Promise<Quiz> {
    const [quiz] = await db.insert(quizzes).values(quizData).returning();
    return quiz;
  }

  async updateQuiz(id: string, quizData: Partial<InsertQuiz>): Promise<Quiz> {
    const [quiz] = await db
      .update(quizzes)
      .set(quizData)
      .where(eq(quizzes.id, id))
      .returning();
    return quiz;
  }

  async deleteQuiz(id: string): Promise<void> {
    await db.delete(quizzes).where(eq(quizzes.id, id));
  }

  // Question operations
  async getQuizQuestions(quizId: string): Promise<Question[]> {
    return await db.select().from(questions)
      .where(eq(questions.quizId, quizId))
      .orderBy(questions.orderIndex);
  }

  async createQuestion(questionData: InsertQuestion): Promise<Question> {
    const [question] = await db.insert(questions).values(questionData).returning();
    return question;
  }

  async updateQuestion(id: string, questionData: Partial<InsertQuestion>): Promise<Question> {
    const [question] = await db
      .update(questions)
      .set(questionData)
      .where(eq(questions.id, id))
      .returning();
    return question;
  }

  async deleteQuestion(id: string): Promise<void> {
    await db.delete(questions).where(eq(questions.id, id));
  }

  // Assignment operations
  async getCourseAssignments(courseId: string): Promise<Assignment[]> {
    return await db.select().from(assignments)
      .where(eq(assignments.courseId, courseId))
      .orderBy(desc(assignments.createdAt));
  }

  async createAssignment(assignmentData: InsertAssignment): Promise<Assignment> {
    const [assignment] = await db.insert(assignments).values(assignmentData).returning();
    return assignment;
  }

  async updateAssignment(id: string, assignmentData: Partial<InsertAssignment>): Promise<Assignment> {
    const [assignment] = await db
      .update(assignments)
      .set(assignmentData)
      .where(eq(assignments.id, id))
      .returning();
    return assignment;
  }

  async deleteAssignment(id: string): Promise<void> {
    await db.delete(assignments).where(eq(assignments.id, id));
  }

  // Training Session operations
  async getCourseTrainingSessions(courseId: string): Promise<TrainingSession[]> {
    return await db.select().from(trainingSessions)
      .where(eq(trainingSessions.courseId, courseId))
      .orderBy(trainingSessions.startDate);
  }

  async getUpcomingTrainingSessions(courseId: string): Promise<TrainingSession[]> {
    const now = new Date();
    return await db.select().from(trainingSessions)
      .where(
        and(
          eq(trainingSessions.courseId, courseId),
          eq(trainingSessions.status, "upcoming"),
          sql`${trainingSessions.startDate} > ${now}`
        )
      )
      .orderBy(trainingSessions.startDate);
  }

  async getTrainingSession(id: string): Promise<TrainingSession | undefined> {
    const [session] = await db.select().from(trainingSessions)
      .where(eq(trainingSessions.id, id));
    return session;
  }

  async createTrainingSession(sessionData: InsertTrainingSession): Promise<TrainingSession> {
    const [session] = await db.insert(trainingSessions).values(sessionData).returning();
    return session;
  }

  async updateTrainingSession(id: string, sessionData: Partial<InsertTrainingSession>): Promise<TrainingSession> {
    const [session] = await db
      .update(trainingSessions)
      .set({ ...sessionData, updatedAt: new Date() })
      .where(eq(trainingSessions.id, id))
      .returning();
    return session;
  }

  async deleteTrainingSession(id: string): Promise<void> {
    await db.delete(trainingSessions).where(eq(trainingSessions.id, id));
  }

  async enrollInTrainingSession(userId: string, sessionId: string): Promise<TrainingSessionEnrollment> {
    const [enrollment] = await db
      .insert(trainingSessionEnrollments)
      .values({ userId, trainingSessionId: sessionId })
      .returning();
    
    // Increment enrolled count
    await db
      .update(trainingSessions)
      .set({ enrolledCount: sql`${trainingSessions.enrolledCount} + 1` })
      .where(eq(trainingSessions.id, sessionId));
    
    return enrollment;
  }

  async getUserTrainingSessionEnrollments(userId: string): Promise<(TrainingSessionEnrollment & { trainingSession: TrainingSession & { course: Course } })[]> {
    const result = await db
      .select()
      .from(trainingSessionEnrollments)
      .leftJoin(trainingSessions, eq(trainingSessionEnrollments.trainingSessionId, trainingSessions.id))
      .leftJoin(courses, eq(trainingSessions.courseId, courses.id))
      .where(eq(trainingSessionEnrollments.userId, userId));
    
    return result.map((row) => ({
      ...row.training_session_enrollments,
      trainingSession: {
        ...row.training_sessions!,
        course: row.courses!,
      },
    }));
  }

  // Enrollment operations
  async getUserEnrollments(userId: string): Promise<(Enrollment & { course: Course })[]> {
    const result = await db
      .select()
      .from(enrollments)
      .leftJoin(courses, eq(enrollments.courseId, courses.id))
      .where(eq(enrollments.userId, userId))
      .orderBy(desc(enrollments.enrolledAt));

    return result.map(row => ({
      ...row.enrollments,
      course: row.courses!,
    }));
  }

  async getCourseEnrollments(courseId: string): Promise<(Enrollment & { user: User })[]> {
    const result = await db
      .select()
      .from(enrollments)
      .leftJoin(users, eq(enrollments.userId, users.id))
      .where(eq(enrollments.courseId, courseId))
      .orderBy(desc(enrollments.enrolledAt));

    return result.map(row => ({
      ...row.enrollments,
      user: row.users!,
    }));
  }

  async createEnrollment(enrollmentData: InsertEnrollment): Promise<Enrollment> {
    const [enrollment] = await db.insert(enrollments).values(enrollmentData).returning();
    
    // Increment student count
    await db
      .update(courses)
      .set({ studentCount: sql`${courses.studentCount} + 1` })
      .where(eq(courses.id, enrollmentData.courseId));
    
    return enrollment;
  }

  async updateEnrollmentProgress(id: string, progress: number): Promise<Enrollment> {
    const [enrollment] = await db
      .update(enrollments)
      .set({ 
        progress,
        completedAt: progress === 100 ? new Date() : null,
      })
      .where(eq(enrollments.id, id))
      .returning();
    return enrollment;
  }

  async getEnrollment(userId: string, courseId: string): Promise<Enrollment | undefined> {
    const [enrollment] = await db.select().from(enrollments)
      .where(and(
        eq(enrollments.userId, userId),
        eq(enrollments.courseId, courseId)
      ));
    return enrollment;
  }

  async updateEnrollmentPayment(id: string, status: string, paymentId: string): Promise<Enrollment> {
    const [enrollment] = await db
      .update(enrollments)
      .set({ 
        paymentStatus: status as any,
        stripePaymentId: paymentId,
      })
      .where(eq(enrollments.id, id))
      .returning();
    return enrollment;
  }

  async updateCourseProgress(userId: string, courseId: string): Promise<void> {
    // Get all lessons for the course
    const courseLessons = await this.getCourseLessons(courseId);
    if (courseLessons.length === 0) return;

    // Get completed lessons
    const completedLessons = await db
      .select()
      .from(lessonProgress)
      .where(and(
        eq(lessonProgress.userId, userId),
        eq(lessonProgress.completed, true)
      ));

    const completedLessonIds = new Set(completedLessons.map(p => p.lessonId));
    const completedCount = courseLessons.filter(lesson => 
      completedLessonIds.has(lesson.id)
    ).length;

    const progress = Math.round((completedCount / courseLessons.length) * 100);

    // Update enrollment progress
    const enrollment = await this.getEnrollment(userId, courseId);
    if (enrollment) {
      await this.updateEnrollmentProgress(enrollment.id, progress);
    }
  }

  // Progress tracking
  async getUserLessonProgress(userId: string, lessonId: string): Promise<LessonProgress | undefined> {
    const [progress] = await db.select().from(lessonProgress)
      .where(and(
        eq(lessonProgress.userId, userId),
        eq(lessonProgress.lessonId, lessonId)
      ));
    return progress;
  }

  async getLessonProgress(userId: string, lessonId: string): Promise<LessonProgress | undefined> {
    return this.getUserLessonProgress(userId, lessonId);
  }

  async markLessonComplete(userId: string, lessonId: string): Promise<LessonProgress> {
    const existing = await this.getUserLessonProgress(userId, lessonId);
    
    if (existing) {
      const [progress] = await db
        .update(lessonProgress)
        .set({ completed: true, completedAt: new Date() })
        .where(eq(lessonProgress.id, existing.id))
        .returning();
      return progress;
    }
    
    const [progress] = await db.insert(lessonProgress).values({
      userId,
      lessonId,
      completed: true,
      completedAt: new Date(),
    }).returning();
    return progress;
  }

  async getUserQuizAttempts(userId: string, quizId: string): Promise<QuizAttempt[]> {
    return await db.select().from(quizAttempts)
      .where(and(
        eq(quizAttempts.userId, userId),
        eq(quizAttempts.quizId, quizId)
      ))
      .orderBy(desc(quizAttempts.attemptedAt));
  }

  async createQuizAttempt(
    userId: string,
    quizId: string,
    score: number,
    passed: boolean,
    answers: Record<string, number>
  ): Promise<QuizAttempt> {
    const [attempt] = await db.insert(quizAttempts).values({
      userId,
      quizId,
      score,
      passed,
      answers,
    }).returning();
    return attempt;
  }

  async getUserAssignmentSubmission(userId: string, assignmentId: string): Promise<AssignmentSubmission | undefined> {
    const [submission] = await db.select().from(assignmentSubmissions)
      .where(and(
        eq(assignmentSubmissions.userId, userId),
        eq(assignmentSubmissions.assignmentId, assignmentId)
      ));
    return submission;
  }

  async createAssignmentSubmission(submissionData: InsertAssignmentSubmission): Promise<AssignmentSubmission> {
    const [submission] = await db.insert(assignmentSubmissions).values(submissionData).returning();
    return submission;
  }

  async gradeAssignment(id: string, score: number, feedback: string): Promise<AssignmentSubmission> {
    const [submission] = await db
      .update(assignmentSubmissions)
      .set({ score, feedback, gradedAt: new Date() })
      .where(eq(assignmentSubmissions.id, id))
      .returning();
    return submission;
  }

  async issueCertificate(userId: string, courseId: string): Promise<Enrollment> {
    const enrollment = await this.getEnrollment(userId, courseId);
    if (!enrollment) {
      throw new Error("Enrollment not found");
    }

    // Check if already issued
    if (enrollment.certificateIssuedAt) {
      return enrollment;
    }

    // Generate certificate ID (using timestamp + random string)
    const certificateId = `CERT-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    // Update enrollment with certificate info
    const [updatedEnrollment] = await db
      .update(enrollments)
      .set({
        certificateUrl: `/certificates/${certificateId}`,
        certificateIssuedAt: new Date(),
        completedAt: enrollment.completedAt || new Date(),
      })
      .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)))
      .returning();

    return updatedEnrollment;
  }
}

export const storage = new DatabaseStorage();
