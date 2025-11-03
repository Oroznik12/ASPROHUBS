import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Users, Star } from "lucide-react";
import { Link } from "wouter";

interface CourseCardProps {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: string;
  students: number;
  rating: number;
  price: number;
  category: string;
}

export function CourseCard({
  id,
  title,
  description,
  image,
  duration,
  students,
  rating,
  price,
  category,
}: CourseCardProps) {
  return (
    <Card className="overflow-hidden hover-elevate transition-all duration-200" data-testid={`card-course-${id}`}>
      <div className="aspect-video overflow-hidden">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover"
        />
      </div>
      <CardHeader className="space-y-0 pb-2">
        <div className="flex items-start justify-between gap-2 mb-2">
          <Badge variant="secondary" className="text-xs" data-testid={`badge-category-${id}`}>
            {category}
          </Badge>
          <div className="flex items-center gap-1" data-testid={`rating-${id}`}>
            <Star className="h-4 w-4 fill-chart-4 text-chart-4" />
            <span className="text-sm font-medium">{rating}</span>
          </div>
        </div>
        <h3 className="text-xl font-semibold line-clamp-1" data-testid={`text-title-${id}`}>
          {title}
        </h3>
      </CardHeader>
      <CardContent className="pb-4">
        <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-description-${id}`}>
          {description}
        </p>
        <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1" data-testid={`duration-${id}`}>
            <Clock className="h-4 w-4" />
            <span>{duration}</span>
          </div>
          <div className="flex items-center gap-1" data-testid={`students-${id}`}>
            <Users className="h-4 w-4" />
            <span>{students.toLocaleString()}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between gap-2 pt-4 border-t">
        <span className="text-2xl font-bold" data-testid={`price-${id}`}>
          ${price}
        </span>
        <Button asChild data-testid={`button-view-${id}`}>
          <Link href={`/courses/${id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
