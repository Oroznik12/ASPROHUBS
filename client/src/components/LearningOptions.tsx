import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Laptop, Check } from "lucide-react";

export function LearningOptions() {
  const options = [
    {
      icon: Users,
      title: "On-Site Training",
      description: "Interactive instructor-led courses at your location",
      features: [
        "Customized curriculum for your team",
        "Hands-on workshops and exercises",
        "Expert trainers with industry experience",
        "Flexible scheduling options",
      ],
      cta: "Request On-Site Training",
    },
    {
      icon: Laptop,
      title: "Self-Paced LMS",
      description: "Learn at your own pace with our comprehensive platform",
      features: [
        "24/7 access to course materials",
        "Video lectures and PDF resources",
        "Interactive quizzes and assignments",
        "Exam prep with practice questions",
      ],
      cta: "Start Learning Online",
    },
  ];

  return (
    <section className="py-16 bg-muted/30">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-options-title">
            Choose Your Learning Path
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-options-subtitle">
            Whether you prefer hands-on classroom training or flexible online learning, we have the perfect solution for you
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {options.map((option, index) => (
            <Card key={index} data-testid={`card-option-${index}`}>
              <CardHeader>
                <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                  <option.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-2xl" data-testid={`text-option-title-${index}`}>
                  {option.title}
                </CardTitle>
                <CardDescription data-testid={`text-option-description-${index}`}>
                  {option.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {option.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2" data-testid={`text-feature-${index}-${idx}`}>
                      <Check className="h-5 w-5 text-chart-3 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button className="w-full" data-testid={`button-option-${index}`}>
                  {option.cta}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
