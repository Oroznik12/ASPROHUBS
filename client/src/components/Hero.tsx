import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import heroImage from "@assets/stock_images/professional_busines_299fede9.jpg";

export function Hero() {
  return (
    <section className="relative h-[60vh] min-h-[500px] w-full overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Professional training environment"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/50" />
      </div>

      <div className="relative container h-full flex items-center justify-center">
        <div className="max-w-3xl text-white text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight" data-testid="text-hero-title">
            Master Professional Certifications
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-white/90" data-testid="text-hero-subtitle">
            Expert-led training and comprehensive self-paced courses for PMP, CBAP, ITIL, and more
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button 
              asChild 
              size="lg" 
              variant="default" 
              className="bg-primary hover:bg-primary border border-primary-border"
              data-testid="button-browse-courses"
            >
              <Link href="/courses">Browse Courses</Link>
            </Button>
            <Button 
              asChild 
              size="lg" 
              variant="outline" 
              className="bg-background/20 backdrop-blur-sm border-white/30 text-white hover:bg-background/30"
              data-testid="button-onsite-training"
            >
              <Link href="/about">Learn About On-Site Training</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
