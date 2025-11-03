import { Card } from "@/components/ui/card";
import { Play } from "lucide-react";

interface VideoPlayerProps {
  title: string;
  thumbnail?: string;
  id?: string;
}

export function VideoPlayer({ title, thumbnail, id }: VideoPlayerProps) {
  return (
    <Card className="overflow-hidden" data-testid={id ? `video-player-${id}` : undefined}>
      <div className="aspect-video bg-muted relative group">
        {thumbnail ? (
          <img src={thumbnail} alt={title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
            <Play className="h-20 w-20 text-primary/50" />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
          <button
            className="h-16 w-16 rounded-full bg-primary flex items-center justify-center hover-elevate active-elevate-2"
            data-testid={id ? `button-play-${id}` : "button-play"}
            onClick={() => console.log("Play video:", title)}
          >
            <Play className="h-8 w-8 text-primary-foreground ml-1" />
          </button>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-medium" data-testid={id ? `text-video-title-${id}` : undefined}>
          {title}
        </h3>
      </div>
    </Card>
  );
}
