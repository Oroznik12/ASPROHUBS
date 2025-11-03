import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AdminLayout } from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, MapPin, Users, Calendar as CalendarIcon, Edit, Trash2 } from "lucide-react";
import type { Course, TrainingSession } from "@shared/schema";

export default function TrainingSessions() {
  const { toast } = useToast();
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<TrainingSession | null>(null);

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const { data: sessions = [], isLoading } = useQuery<TrainingSession[]>({
    queryKey: ["/api/courses", selectedCourseId, "training-sessions"],
    enabled: !!selectedCourseId,
  });

  const [formData, setFormData] = useState({
    sessionType: "virtual" as "virtual" | "classroom",
    startDate: "",
    endDate: "",
    capacity: 25,
    price: "",
    location: "",
    status: "upcoming" as "upcoming" | "in-progress" | "completed" | "cancelled",
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/training-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create training session");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", selectedCourseId, "training-sessions"] });
      toast({ title: "Success", description: "Training session created successfully" });
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create training session", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await fetch(`/api/training-sessions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update training session");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", selectedCourseId, "training-sessions"] });
      toast({ title: "Success", description: "Training session updated successfully" });
      setIsDialogOpen(false);
      setEditingSession(null);
      resetForm();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update training session", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/training-sessions/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete training session");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", selectedCourseId, "training-sessions"] });
      toast({ title: "Success", description: "Training session deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete training session", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      sessionType: "virtual",
      startDate: "",
      endDate: "",
      capacity: 25,
      price: "",
      location: "",
      status: "upcoming",
    });
  };

  const handleSubmit = () => {
    if (!selectedCourseId) {
      toast({ title: "Error", description: "Please select a course", variant: "destructive" });
      return;
    }

    const payload = {
      courseId: selectedCourseId,
      ...formData,
      startDate: new Date(formData.startDate).toISOString(),
      endDate: new Date(formData.endDate).toISOString(),
    };

    if (editingSession) {
      updateMutation.mutate({ id: editingSession.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleEdit = (session: TrainingSession) => {
    setEditingSession(session);
    setFormData({
      sessionType: session.sessionType,
      startDate: new Date(session.startDate).toISOString().slice(0, 16),
      endDate: new Date(session.endDate).toISOString().slice(0, 16),
      capacity: session.capacity,
      price: session.price,
      location: session.location || "",
      status: session.status || "upcoming",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this training session?")) {
      deleteMutation.mutate(id);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming": return "bg-blue-500";
      case "in-progress": return "bg-green-500";
      case "completed": return "bg-gray-500";
      case "cancelled": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Training Sessions Management</h1>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingSession(null);
                  resetForm();
                }}
                disabled={!selectedCourseId}
                data-testid="button-add-session"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Training Session
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingSession ? "Edit" : "Create"} Training Session</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="session-type">Session Type *</Label>
                    <Select
                      value={formData.sessionType}
                      onValueChange={(value: "virtual" | "classroom") =>
                        setFormData({ ...formData, sessionType: value })
                      }
                    >
                      <SelectTrigger id="session-type" data-testid="select-session-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="virtual">Virtual</SelectItem>
                        <SelectItem value="classroom">Classroom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="capacity">Capacity *</Label>
                    <Input
                      id="capacity"
                      type="number"
                      min="1"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 25 })}
                      data-testid="input-capacity"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start-date">Start Date *</Label>
                    <Input
                      id="start-date"
                      type="datetime-local"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      data-testid="input-start-date"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end-date">End Date *</Label>
                    <Input
                      id="end-date"
                      type="datetime-local"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      data-testid="input-end-date"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Price (USD) *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="499.00"
                      data-testid="input-price"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger id="status" data-testid="select-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">
                    {formData.sessionType === "virtual" ? "Meeting Link" : "Address"} *
                  </Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder={
                      formData.sessionType === "virtual"
                        ? "https://zoom.us/j/..."
                        : "123 Training Center, City, State"
                    }
                    data-testid="input-location"
                  />
                </div>

                <Button
                  onClick={handleSubmit}
                  className="w-full"
                  disabled={
                    !formData.startDate ||
                    !formData.endDate ||
                    !formData.price ||
                    !formData.location
                  }
                  data-testid="button-save-session"
                >
                  {editingSession ? "Update" : "Create"} Session
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Select Course</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
              <SelectTrigger data-testid="select-course">
                <SelectValue placeholder="Choose a course..." />
              </SelectTrigger>
              <SelectContent>
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id}>
                    {course.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedCourseId && (
          <Card>
            <CardHeader>
              <CardTitle>Training Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center p-8">
                  <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                </div>
              ) : sessions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No training sessions scheduled for this course.
                </div>
              ) : (
                <Tabs defaultValue="all">
                  <TabsList>
                    <TabsTrigger value="all">All Sessions</TabsTrigger>
                    <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
                  </TabsList>
                  <TabsContent value="all" className="space-y-4 mt-4">
                    {sessions.map((session) => (
                      <SessionCard
                        key={session.id}
                        session={session}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        getStatusColor={getStatusColor}
                      />
                    ))}
                  </TabsContent>
                  <TabsContent value="upcoming" className="space-y-4 mt-4">
                    {sessions
                      .filter((s) => s.status === "upcoming")
                      .map((session) => (
                        <SessionCard
                          key={session.id}
                          session={session}
                          onEdit={handleEdit}
                          onDelete={handleDelete}
                          getStatusColor={getStatusColor}
                        />
                      ))}
                  </TabsContent>
                  <TabsContent value="completed" className="space-y-4 mt-4">
                    {sessions
                      .filter((s) => s.status === "completed")
                      .map((session) => (
                        <SessionCard
                          key={session.id}
                          session={session}
                          onEdit={handleEdit}
                          onDelete={handleDelete}
                          getStatusColor={getStatusColor}
                        />
                      ))}
                  </TabsContent>
                </Tabs>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

function SessionCard({
  session,
  onEdit,
  onDelete,
  getStatusColor,
}: {
  session: TrainingSession;
  onEdit: (session: TrainingSession) => void;
  onDelete: (id: string) => void;
  getStatusColor: (status: string) => string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-3">
              <Badge className={getStatusColor(session.status || "upcoming")}>
                {session.status || "upcoming"}
              </Badge>
              <Badge variant="outline">
                {session.sessionType === "virtual" ? "Virtual" : "Classroom"}
              </Badge>
              <span className="text-sm font-semibold">${session.price}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <CalendarIcon className="h-4 w-4" />
                <div>
                  <div>Start: {new Date(session.startDate).toLocaleString()}</div>
                  <div>End: {new Date(session.endDate).toLocaleString()}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>
                  {session.enrolledCount} / {session.capacity} enrolled
                </span>
              </div>
            </div>

            {session.location && (
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 mt-0.5" />
                <span className="break-all">{session.location}</span>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onEdit(session)}
              data-testid={`button-edit-${session.id}`}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => onDelete(session.id)}
              data-testid={`button-delete-${session.id}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
