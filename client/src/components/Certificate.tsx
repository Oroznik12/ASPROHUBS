import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { format } from "date-fns";

interface CertificateProps {
  userName: string;
  courseTitle: string;
  completedAt: Date;
  certificateId?: string;
}

export function Certificate({ userName, courseTitle, completedAt, certificateId }: CertificateProps) {
  const handleDownload = () => {
    // Create a canvas to render the certificate
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas dimensions
    canvas.width = 1200;
    canvas.height = 850;

    // Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 8;
    ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);

    // Inner border
    ctx.strokeStyle = "#3b82f6";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, 60, canvas.width - 120, canvas.height - 120);

    // Header
    ctx.fillStyle = "#1e3a8a";
    ctx.font = "bold 48px Arial";
    ctx.textAlign = "center";
    ctx.fillText("CERTIFICATE OF COMPLETION", canvas.width / 2, 150);

    // Subheader
    ctx.font = "24px Arial";
    ctx.fillStyle = "#64748b";
    ctx.fillText("This certifies that", canvas.width / 2, 220);

    // Student name
    ctx.font = "bold 52px Arial";
    ctx.fillStyle = "#0f172a";
    ctx.fillText(userName, canvas.width / 2, 300);

    // Has successfully completed
    ctx.font = "24px Arial";
    ctx.fillStyle = "#64748b";
    ctx.fillText("has successfully completed the course", canvas.width / 2, 370);

    // Course title
    ctx.font = "bold 36px Arial";
    ctx.fillStyle = "#1e3a8a";
    ctx.fillText(courseTitle, canvas.width / 2, 440);

    // Date
    ctx.font = "20px Arial";
    ctx.fillStyle = "#64748b";
    ctx.fillText(
      `Completed on ${format(completedAt, "MMMM dd, yyyy")}`,
      canvas.width / 2,
      520
    );

    // Company name
    ctx.font = "bold 28px Arial";
    ctx.fillStyle = "#1e3a8a";
    ctx.fillText("ASPRO Business Solutions", canvas.width / 2, 620);

    // Certificate ID (if provided)
    if (certificateId) {
      ctx.font = "14px Arial";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`Certificate ID: ${certificateId}`, canvas.width / 2, 750);
    }

    // Signature line
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2 - 150, 700);
    ctx.lineTo(canvas.width / 2 + 150, 700);
    ctx.stroke();

    ctx.font = "18px Arial";
    ctx.fillStyle = "#64748b";
    ctx.fillText("Authorized Signature", canvas.width / 2, 730);

    // Convert to blob and download
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${courseTitle.replace(/\s+/g, "_")}_Certificate.png`;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardContent className="p-8">
        <div className="border-8 border-primary rounded-lg p-8 bg-gradient-to-br from-background to-muted/20">
          <div className="text-center space-y-6">
            <div className="border-b-2 border-primary/20 pb-4">
              <h1 className="text-4xl font-bold text-primary mb-2">
                CERTIFICATE OF COMPLETION
              </h1>
              <p className="text-muted-foreground">This certifies that</p>
            </div>

            <div className="py-4">
              <h2 className="text-5xl font-bold mb-4" data-testid="text-certificate-name">
                {userName}
              </h2>
              <p className="text-lg text-muted-foreground mb-2">
                has successfully completed the course
              </p>
              <h3 className="text-3xl font-bold text-primary mb-4" data-testid="text-certificate-course">
                {courseTitle}
              </h3>
              <p className="text-muted-foreground" data-testid="text-certificate-date">
                Completed on {format(completedAt, "MMMM dd, yyyy")}
              </p>
            </div>

            <div className="border-t-2 border-primary/20 pt-6 mt-8">
              <p className="text-2xl font-semibold text-primary mb-2">
                ASPRO Business Solutions
              </p>
              {certificateId && (
                <p className="text-sm text-muted-foreground">
                  Certificate ID: {certificateId}
                </p>
              )}
              <div className="mt-8 pt-4 border-t border-muted-foreground/20 max-w-xs mx-auto">
                <p className="text-sm text-muted-foreground">Authorized Signature</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <Button onClick={handleDownload} data-testid="button-download-certificate">
            <Download className="h-4 w-4 mr-2" />
            Download Certificate
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
