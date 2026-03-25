import { BookOpen, Home, Upload, User, Users } from "lucide-react";
import type { UserProfile } from "../backend.d";
import CommunityPage from "../pages/CommunityPage";
import HomePage from "../pages/HomePage";
import ProfilePage from "../pages/ProfilePage";
import UploadPage from "../pages/UploadPage";

type Tab = "home" | "upload" | "community" | "profile";

interface Props {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  profile: UserProfile;
}

const navItems: { id: Tab; icon: React.ElementType; label: string }[] = [
  { id: "home", icon: Home, label: "Home" },
  { id: "upload", icon: Upload, label: "Upload" },
  { id: "community", icon: Users, label: "Community" },
  { id: "profile", icon: User, label: "Profile" },
];

export default function MainLayout({
  activeTab,
  setActiveTab,
  profile,
}: Props) {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-16 bg-card border-r border-border py-6 items-center gap-2 sticky top-0 h-screen">
        <div className="mb-4">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-primary-foreground" />
          </div>
        </div>
        {navItems.map(({ id, icon: Icon, label }) => (
          <button
            type="button"
            key={id}
            data-ocid={`nav.${id}_link`}
            onClick={() => setActiveTab(id)}
            title={label}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
              activeTab === id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            <Icon className="w-5 h-5" />
          </button>
        ))}
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top header */}
        <header className="bg-card border-b border-border px-4 md:px-6 py-3 flex items-center gap-3 sticky top-0 z-10">
          <div className="flex items-center gap-2 md:hidden">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <BookOpen className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-bold text-base text-foreground">EduHub</span>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-xs font-bold text-primary">
                {profile.name.slice(0, 2).toUpperCase()}
              </span>
            </div>
            <span className="hidden sm:block text-sm font-medium text-foreground">
              {profile.name}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 pb-20 md:pb-0">
          {activeTab === "home" && (
            <HomePage profile={profile} setActiveTab={setActiveTab} />
          )}
          {activeTab === "upload" && <UploadPage />}
          {activeTab === "community" && <CommunityPage profile={profile} />}
          {activeTab === "profile" && (
            <ProfilePage profile={profile} setActiveTab={setActiveTab} />
          )}
        </main>
      </div>

      {/* Bottom navigation — mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-20">
        <div className="flex">
          {navItems.map(({ id, icon: Icon, label }) => (
            <button
              type="button"
              key={id}
              data-ocid={`bottom_nav.${id}_link`}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex flex-col items-center py-2.5 gap-1 relative transition-colors ${
                activeTab === id ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {activeTab === id && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary rounded-full" />
              )}
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
