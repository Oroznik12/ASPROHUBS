import { db } from "./db";
import { courses, lessons, quizzes, questions, users } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  // Create demo courses
  const courseData = [
    {
      title: "PMP Certification Training",
      description: "Master project management with our comprehensive PMP certification course aligned with PMBOK 7th edition. Learn essential project management frameworks, methodologies, and best practices.",
      category: "Project Management",
      imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800",
      price: "599.00",
      duration: "40 hours",
      deliveryMode: "hybrid" as const,
      rating: "4.8",
      studentCount: 2500,
      isPublished: true,
    },
    {
      title: "Business Analysis CBAP",
      description: "Become a certified business analyst with hands-on training in requirements analysis, stakeholder management, and business process modeling.",
      category: "Business Analysis",
      imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800",
      price: "549.00",
      duration: "35 hours",
      deliveryMode: "self-paced" as const,
      rating: "4.7",
      studentCount: 1800,
      isPublished: true,
    },
    {
      title: "ITIL 4 Foundation",
      description: "Learn IT service management best practices and prepare for ITIL 4 Foundation certification. Understand the service value system and key concepts.",
      category: "IT Service Management",
      imageUrl: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800",
      price: "399.00",
      duration: "20 hours",
      deliveryMode: "self-paced" as const,
      rating: "4.9",
      studentCount: 3200,
      isPublished: true,
    },
    {
      title: "Professional Scrum Master",
      description: "Master Scrum framework and agile methodologies to lead high-performing teams. Learn to facilitate sprints, remove impediments, and drive continuous improvement.",
      category: "Agile & Scrum",
      imageUrl: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800",
      price: "449.00",
      duration: "16 hours",
      deliveryMode: "on-site" as const,
      rating: "4.8",
      studentCount: 2100,
      isPublished: true,
    },
    {
      title: "Risk Management Professional",
      description: "Develop expertise in project risk management and earn your RMP certification. Learn to identify, analyze, and respond to project risks effectively.",
      category: "Risk Management",
      imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800",
      price: "529.00",
      duration: "30 hours",
      deliveryMode: "hybrid" as const,
      rating: "4.6",
      studentCount: 1500,
      isPublished: true,
    },
    {
      title: "Data Analysis Fundamentals",
      description: "Learn data analysis techniques, tools, and visualization for business decision making. Master Excel, SQL, and data visualization tools.",
      category: "Data Analysis",
      imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800",
      price: "479.00",
      duration: "25 hours",
      deliveryMode: "self-paced" as const,
      rating: "4.7",
      studentCount: 2800,
      isPublished: true,
    },
    {
      title: "MS Project Professional",
      description: "Master Microsoft Project for professional project planning and scheduling. Learn to create project plans, track progress, and manage resources.",
      category: "Project Management Tools",
      imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800",
      price: "349.00",
      duration: "18 hours",
      deliveryMode: "self-paced" as const,
      rating: "4.5",
      studentCount: 1200,
      isPublished: true,
    },
    {
      title: "Primavera P6 Essentials",
      description: "Learn Oracle Primavera P6 for enterprise project portfolio management. Master scheduling, resource management, and project controls.",
      category: "Project Management Tools",
      imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800",
      price: "499.00",
      duration: "28 hours",
      deliveryMode: "on-site" as const,
      rating: "4.6",
      studentCount: 950,
      isPublished: true,
    },
  ];

  const createdCourses = await db.insert(courses).values(courseData).returning();
  console.log(`Created ${createdCourses.length} courses`);

  // Create lessons for first course (PMP)
  const pmpCourse = createdCourses[0];
  const lessonData = [
    {
      courseId: pmpCourse.id,
      title: "Introduction to Project Management",
      description: "Overview of project management principles and the PMBOK framework",
      videoUrl: "https://example.com/video1.mp4",
      content: "Welcome to PMP Certification Training...",
      duration: 45,
      orderIndex: 1,
    },
    {
      courseId: pmpCourse.id,
      title: "Project Integration Management",
      description: "Learn how to coordinate all project management processes",
      videoUrl: "https://example.com/video2.mp4",
      content: "Project Integration Management ensures...",
      duration: 60,
      orderIndex: 2,
    },
    {
      courseId: pmpCourse.id,
      title: "Project Scope Management",
      description: "Define and control what is included in the project",
      videoUrl: "https://example.com/video3.mp4",
      content: "Scope management is critical for...",
      duration: 55,
      orderIndex: 3,
    },
    {
      courseId: pmpCourse.id,
      title: "Project Schedule Management",
      description: "Master techniques for effective schedule planning and control",
      videoUrl: "https://example.com/video4.mp4",
      content: "Schedule management involves...",
      duration: 65,
      orderIndex: 4,
    },
    {
      courseId: pmpCourse.id,
      title: "Project Cost Management",
      description: "Learn to estimate, budget, and control project costs",
      videoUrl: "https://example.com/video5.mp4",
      content: "Cost management ensures...",
      duration: 50,
      orderIndex: 5,
    },
  ];

  const createdLessons = await db.insert(lessons).values(lessonData).returning();
  console.log(`Created ${createdLessons.length} lessons for PMP course`);

  // Create quiz for PMP course
  const quizData = {
    courseId: pmpCourse.id,
    title: "PMP Foundation Quiz",
    description: "Test your understanding of basic PMP concepts",
    passingScore: 70,
  };

  const [createdQuiz] = await db.insert(quizzes).values(quizData).returning();
  console.log(`Created quiz for PMP course`);

  // Create questions for quiz
  const questionData = [
    {
      quizId: createdQuiz.id,
      question: "What is the primary purpose of a project charter?",
      options: [
        "To authorize the project and assign the project manager",
        "To define the project scope in detail",
        "To track project progress",
        "To close the project"
      ],
      correctAnswer: 0,
      explanation: "The project charter formally authorizes the project and provides the project manager with the authority to apply resources.",
      orderIndex: 1,
    },
    {
      quizId: createdQuiz.id,
      question: "Which process group contains the most processes?",
      options: [
        "Initiating",
        "Planning",
        "Executing",
        "Monitoring and Controlling"
      ],
      correctAnswer: 1,
      explanation: "The Planning process group contains the most processes as it involves detailed planning of all aspects of the project.",
      orderIndex: 2,
    },
    {
      quizId: createdQuiz.id,
      question: "What is a stakeholder?",
      options: [
        "Only the project sponsor",
        "Anyone who can impact or be impacted by the project",
        "Only the project team members",
        "Only the customer"
      ],
      correctAnswer: 1,
      explanation: "A stakeholder is any individual, group, or organization that can impact, be impacted by, or perceive itself to be impacted by a decision, activity, or outcome of a project.",
      orderIndex: 3,
    },
  ];

  await db.insert(questions).values(questionData);
  console.log(`Created ${questionData.length} questions for quiz`);

  console.log("Seeding completed successfully!");
}

seed().catch((error) => {
  console.error("Error seeding database:", error);
  process.exit(1);
});
