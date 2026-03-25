import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Clock, FileText, Users } from "lucide-react";
import { motion } from "motion/react";
import type { UserProfile } from "../backend.d";
import { useGetDashboardSummary } from "../hooks/useQueries";
import { formatTimestamp, getInitials } from "../utils/helpers";

type Tab = "home" | "upload" | "community" | "profile";

interface Props {
  profile: UserProfile;
  setActiveTab: (tab: Tab) => void;
}

export default function HomePage({ profile, setActiveTab }: Props) {
  const { data: summary, isLoading } = useGetDashboardSummary();

  const statsCards = [
    {
      label: "Files Uploaded",
      value: isLoading ? null : String(summary?.userFilesCount ?? 0),
      icon: FileText,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Community Posts",
      value: isLoading ? null : String(summary?.recentPosts?.length ?? 0),
      icon: Users,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Subjects",
      value: isLoading ? null : String(profile.subjects.length),
      icon: BookOpen,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
  ];

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-primary rounded-2xl px-6 py-5 text-primary-foreground"
        data-ocid="home.section"
      >
        <p className="text-sm opacity-80 mb-1">Welcome back 👋</p>
        <h1 className="text-2xl md:text-3xl font-bold">{profile.name}</h1>
        <p className="text-sm opacity-80 mt-1">{profile.course}</p>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        {statsCards.map(({ label, value, icon: Icon, color, bg }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.07 }}
            className="bg-card rounded-xl p-4 border border-border shadow-card"
            data-ocid={`home.stat.${i + 1}`}
          >
            <div
              className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}
            >
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            {value === null ? (
              <Skeleton className="h-8 w-12 mb-1" />
            ) : (
              <p className="text-2xl md:text-3xl font-extrabold text-foreground">
                {value}
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Two-column below */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent posts - wider */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-foreground">Recent Posts</h2>
            <button
              type="button"
              data-ocid="home.community_link"
              onClick={() => setActiveTab("community")}
              className="text-xs text-primary font-medium hover:underline"
            >
              View all
            </button>
          </div>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))}
            </div>
          ) : summary?.recentPosts?.length === 0 ? (
            <div
              className="bg-card rounded-xl border border-border p-6 text-center text-muted-foreground text-sm"
              data-ocid="home.posts.empty_state"
            >
              No community posts yet. Be the first!
            </div>
          ) : (
            <div className="space-y-3">
              {(summary?.recentPosts ?? []).slice(0, 3).map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="bg-card rounded-xl border border-border p-4 shadow-card"
                  data-ocid={`home.post.item.${i + 1}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-primary">
                        {getInitials(post.authorName)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-semibold text-foreground">
                          {post.authorName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatTimestamp(post.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {post.text}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* My Subjects */}
        <div className="space-y-4">
          <h2 className="font-bold text-foreground">My Subjects</h2>
          <div className="bg-card rounded-xl border border-border p-4 shadow-card">
            {profile.subjects.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No subjects added yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {profile.subjects.map((subj) => (
                  <span
                    key={subj}
                    className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-xs font-medium"
                  >
                    {subj}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <h2 className="font-bold text-foreground">Quick Actions</h2>
          <div className="bg-card rounded-xl border border-border p-4 shadow-card space-y-2">
            <button
              type="button"
              data-ocid="home.upload_button"
              onClick={() => setActiveTab("upload")}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors text-left"
            >
              <Clock className="w-4 h-4 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Upload Resources
                </p>
                <p className="text-xs text-muted-foreground">
                  Share study materials
                </p>
              </div>
            </button>
            <button
              type="button"
              data-ocid="home.community_action_button"
              onClick={() => setActiveTab("community")}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors text-left"
            >
              <Users className="w-4 h-4 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Community Feed
                </p>
                <p className="text-xs text-muted-foreground">
                  Connect with classmates
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
