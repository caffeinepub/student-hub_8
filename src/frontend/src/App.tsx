import { Toaster } from "@/components/ui/sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import MainLayout from "./components/MainLayout";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetOwnProfile } from "./hooks/useQueries";
import LandingPage from "./pages/LandingPage";
import SignUpForm from "./pages/SignUpForm";

export default function App() {
  const { identity, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";
  const qc = useQueryClient();

  const {
    data: profile,
    isLoading: profileLoading,
    isFetched,
  } = useGetOwnProfile();

  const [activeTab, setActiveTab] = useState<
    "home" | "upload" | "community" | "profile"
  >("home");

  const showProfileSetup =
    isAuthenticated && !profileLoading && isFetched && profile === null;

  if (!isAuthenticated) {
    return (
      <>
        <LandingPage />
        <Toaster />
      </>
    );
  }

  if (isLoggingIn || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground text-sm">Loading your profile…</p>
        </div>
      </div>
    );
  }

  if (showProfileSetup) {
    return (
      <>
        <SignUpForm
          onComplete={() => {
            qc.invalidateQueries({ queryKey: ["ownProfile"] });
          }}
        />
        <Toaster />
      </>
    );
  }

  return (
    <>
      <MainLayout
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={profile!}
      />
      <Toaster />
    </>
  );
}
