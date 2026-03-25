import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  Check,
  Loader2,
  LogOut,
  Pencil,
  User,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useUpdateProfile } from "../hooks/useQueries";

type Tab = "home" | "upload" | "community" | "profile";

interface Props {
  profile: UserProfile;
  setActiveTab: (tab: Tab) => void;
}

export default function ProfilePage({ profile }: Props) {
  const { clear } = useInternetIdentity();
  const qc = useQueryClient();
  const updateProfile = useUpdateProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [course, setCourse] = useState(profile.course);
  const [subjectsStr, setSubjectsStr] = useState(profile.subjects.join(", "));

  const handleSave = async () => {
    const subjects = subjectsStr
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      await updateProfile.mutateAsync({
        name: name.trim(),
        course: course.trim(),
        subjects,
        filesCount: profile.filesCount,
      });
      setIsEditing(false);
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to update profile.");
    }
  };

  const handleCancel = () => {
    setName(profile.name);
    setCourse(profile.course);
    setSubjectsStr(profile.subjects.join(", "));
    setIsEditing(false);
  };

  const handleLogout = async () => {
    await clear();
    qc.clear();
  };

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">My Profile</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage your account details
        </p>
      </div>

      {/* Avatar card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-xl p-6 shadow-card flex items-center gap-4"
        data-ocid="profile.card"
      >
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <span className="text-2xl font-bold text-primary">
            {profile.name.slice(0, 2).toUpperCase()}
          </span>
        </div>
        <div>
          <p className="text-lg font-bold text-foreground">{profile.name}</p>
          <p className="text-sm text-muted-foreground">{profile.course}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {profile.filesCount.toString()} files uploaded
          </p>
        </div>
      </motion.div>

      {/* Details card */}
      <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            Profile Details
          </h2>
          {!isEditing ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="gap-1.5 text-primary hover:text-primary"
              data-ocid="profile.edit_button"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit
            </Button>
          ) : (
            <div className="flex gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancel}
                className="gap-1 text-muted-foreground"
                data-ocid="profile.cancel_button"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                disabled={updateProfile.isPending}
                className="gap-1"
                data-ocid="profile.save_button"
              >
                {updateProfile.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                Save
              </Button>
            </div>
          )}
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">
              Full Name
            </Label>
            {isEditing ? (
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-ocid="profile.name.input"
              />
            ) : (
              <p className="text-sm font-medium text-foreground">
                {profile.name}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">
              Course
            </Label>
            {isEditing ? (
              <Input
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                data-ocid="profile.course.input"
              />
            ) : (
              <p className="text-sm font-medium text-foreground">
                {profile.course}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground uppercase tracking-wide">
              Subjects
            </Label>
            {isEditing ? (
              <Input
                value={subjectsStr}
                onChange={(e) => setSubjectsStr(e.target.value)}
                placeholder="e.g. Math, Physics, CS"
                data-ocid="profile.subjects.input"
              />
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {profile.subjects.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No subjects added
                  </p>
                ) : (
                  profile.subjects.map((s) => (
                    <span
                      key={s}
                      className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-xs font-medium"
                    >
                      {s}
                    </span>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Subjects detail */}
      <div className="bg-card border border-border rounded-xl p-5 shadow-card">
        <h2 className="font-semibold text-foreground flex items-center gap-2 mb-3">
          <BookOpen className="w-4 h-4 text-primary" />
          Enrolled Subjects
        </h2>
        {profile.subjects.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No subjects listed. Edit your profile to add them.
          </p>
        ) : (
          <div className="space-y-2">
            {profile.subjects.map((s, i) => (
              <div
                key={s}
                className="flex items-center gap-3 py-2 border-b border-border last:border-0"
              >
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                  {i + 1}
                </div>
                <span className="text-sm font-medium text-foreground">{s}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Logout */}
      <Button
        variant="outline"
        className="w-full rounded-xl border-destructive/40 text-destructive hover:bg-destructive/5 hover:text-destructive"
        onClick={handleLogout}
        data-ocid="profile.logout_button"
      >
        <LogOut className="w-4 h-4 mr-2" />
        Log out
      </Button>

      {/* Footer */}
      <p className="text-center text-xs text-muted-foreground py-2">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </p>
    </div>
  );
}
