import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useUpdateProfile } from "../hooks/useQueries";

interface Props {
  onComplete: () => void;
}

export default function SignUpForm({ onComplete }: Props) {
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [subjectsStr, setSubjectsStr] = useState("");
  const updateProfile = useUpdateProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !course.trim()) return;
    const subjects = subjectsStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      await updateProfile.mutateAsync({
        name: name.trim(),
        course: course.trim(),
        subjects,
        filesCount: 0n,
      });
      onComplete();
    } catch {
      toast.error("Failed to create profile. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-card border border-border rounded-2xl shadow-card w-full max-w-md p-8"
      >
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg text-foreground">EduHub</span>
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-1">
          Set up your profile
        </h2>
        <p className="text-muted-foreground text-sm mb-6">
          Tell us about yourself to get started.
        </p>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          data-ocid="signup.modal"
        >
          <div className="space-y-1">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              data-ocid="signup.input"
              placeholder="e.g. Alex Johnson"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="course">Course / Program</Label>
            <Input
              id="course"
              data-ocid="signup.course_input"
              placeholder="e.g. Computer Science"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="subjects">Subjects (comma-separated)</Label>
            <Input
              id="subjects"
              data-ocid="signup.subjects_input"
              placeholder="e.g. Algorithms, Data Structures, OS"
              value={subjectsStr}
              onChange={(e) => setSubjectsStr(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Separate multiple subjects with commas
            </p>
          </div>
          <Button
            type="submit"
            className="w-full rounded-lg"
            disabled={updateProfile.isPending || !name.trim() || !course.trim()}
            data-ocid="signup.submit_button"
          >
            {updateProfile.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating
                profile…
              </>
            ) : (
              "Create Profile"
            )}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
