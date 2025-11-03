import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, Users, Target, TrendingUp, BookOpen, Shield } from "lucide-react";

export default function About() {
  const stats = [
    { icon: Users, value: "15,000+", label: "Active Students" },
    { icon: Award, value: "98%", label: "Pass Rate" },
    { icon: BookOpen, value: "50+", label: "Expert Instructors" },
    { icon: TrendingUp, value: "95%", label: "Satisfaction Rate" },
  ];

  const values = [
    {
      icon: Target,
      title: "Excellence in Education",
      description: "We are committed to providing the highest quality professional training that meets international standards and exceeds expectations.",
    },
    {
      icon: Shield,
      title: "Proven Track Record",
      description: "With years of experience and thousands of successful certifications, we have established ourselves as a trusted training partner.",
    },
    {
      icon: Users,
      title: "Student-Centered Approach",
      description: "Our flexible learning options and comprehensive support ensure every student has the resources needed to succeed.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <div className="bg-primary text-primary-foreground py-16">
        <div className="container text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4" data-testid="heading-about">
            About ASPRO Business Solutions
          </h1>
          <p className="text-lg max-w-3xl mx-auto opacity-90">
            Your trusted partner in professional certification and career advancement
          </p>
        </div>
      </div>

      {/* Mission Section */}
      <div className="container py-16">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl text-center">Our Mission</CardTitle>
            </CardHeader>
            <CardContent className="text-center text-lg space-y-4">
              <p>
                At ASPRO Business Solutions, we are dedicated to empowering professionals with the knowledge, 
                skills, and certifications needed to excel in today's competitive business environment.
              </p>
              <p>
                We believe that quality education should be accessible, flexible, and aligned with industry 
                standards. Our comprehensive training programs combine expert instruction with innovative 
                learning technology to deliver exceptional results.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-muted py-16">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-12">Our Impact</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index}>
                  <CardContent className="pt-6 text-center">
                    <Icon className="w-12 h-12 mx-auto mb-4 text-primary" />
                    <div className="text-4xl font-bold mb-2">{stat.value}</div>
                    <p className="text-muted-foreground">{stat.label}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="container py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Our Core Values</h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <Card key={index}>
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* What We Offer */}
      <div className="bg-muted py-16">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-8">What We Offer</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>On-Site Training</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Professional instructor-led training sessions delivered at your organization or our training centers.
                  </p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                      <span>Customized curriculum to meet your team's needs</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                      <span>Interactive classroom sessions with expert instructors</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                      <span>Hands-on exercises and real-world case studies</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Self-Paced LMS</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Comprehensive online learning platform with video lectures, quizzes, and certification preparation.
                  </p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                      <span>Learn at your own pace, anytime, anywhere</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                      <span>Access to comprehensive study materials and resources</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                      <span>Practice tests and interactive assessments</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Certifications Section */}
      <div className="container py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">Professional Certifications We Offer</h2>
          <p className="text-lg text-muted-foreground mb-8">
            We provide comprehensive training for industry-leading certifications
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {["PMP", "CBAP", "ITIL", "RMP", "PSM", "Data Analysis", "MS Project", "Primavera P6"].map((cert) => (
              <Card key={cert}>
                <CardContent className="py-4 text-center font-semibold">
                  {cert}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <footer className="border-t py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>&copy; 2024 ASPRO Business Solutions. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
