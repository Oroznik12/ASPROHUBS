import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AdminLayout } from "@/components/AdminLayout";
import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import Courses from "@/pages/Courses";
import CourseDetail from "@/pages/CourseDetail";
import TrainingSessionDetail from "@/pages/TrainingSessionDetail";
import CourseLearning from "@/pages/CourseLearning";
import TestPrep from "@/pages/TestPrep";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import CourseManagement from "@/pages/admin/CourseManagement";
import CourseEditor from "@/pages/admin/CourseEditor";
import TrainingSessions from "@/pages/admin/TrainingSessions";
import StudentManagement from "@/pages/admin/StudentManagement";
import Reports from "@/pages/admin/Reports";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/courses" component={Courses} />
      <Route path="/courses/:id" component={CourseDetail} />
      <Route path="/training-sessions/:id" component={TrainingSessionDetail} />
      <Route path="/learn/:id" component={CourseLearning} />
      <Route path="/test-prep/:id" component={TestPrep} />
      <Route path="/admin">
        {() => (
          <AdminLayout>
            <AdminDashboard />
          </AdminLayout>
        )}
      </Route>
      <Route path="/admin/courses">
        {() => (
          <AdminLayout>
            <CourseManagement />
          </AdminLayout>
        )}
      </Route>
      <Route path="/admin/courses/:id/edit">
        {() => (
          <AdminLayout>
            <CourseEditor />
          </AdminLayout>
        )}
      </Route>
      <Route path="/admin/training-sessions">
        {() => (
          <AdminLayout>
            <TrainingSessions />
          </AdminLayout>
        )}
      </Route>
      <Route path="/admin/students">
        {() => (
          <AdminLayout>
            <StudentManagement />
          </AdminLayout>
        )}
      </Route>
      <Route path="/admin/reports">
        {() => (
          <AdminLayout>
            <Reports />
          </AdminLayout>
        )}
      </Route>
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
