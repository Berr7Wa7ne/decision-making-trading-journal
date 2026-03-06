import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Journal from "./pages/Journal";
import NewTrade from "./pages/NewTrade";
import MissedTrade from "./pages/MissedTrade";
import EditMissedTrade from "./pages/EditMissedTrade";
import Narrative from "./pages/Narrative";
import Analytics from "./pages/Analytics";
import SettingsPage from "./pages/SettingsPage";
import NotFound from "./pages/NotFound";
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import VerifyOTP from "./pages/auth/VerifyOTP";
import Onboarding from "./pages/auth/Onboarding";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetEmailSent from "./pages/auth/ResetEmailSent";
import ResetPassword from "./pages/auth/ResetPassword";
import ResetSuccess from "./pages/auth/ResetSuccess";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import React from "react";

const queryClient = new QueryClient();

function ProtectedRoutes() {
  return <AppLayout />;
}

function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      // merge with existing cache so missing fields don't wipe out truthy values
      const old = queryClient.getQueryData(["profile", user?.id]) as any;
      const merged = { ...old, ...data };
      console.log(
        "[OnboardingGate] raw fetch from Supabase:",
        JSON.stringify(data),
        "| old cache:",
        JSON.stringify(old),
        "-> merged:",
        JSON.stringify(merged),
        "| welcome_banner_dismissed:",
        (merged as any)?.welcome_banner_dismissed
      );
      return merged;
    },
    enabled: !!user,
    staleTime: 30000, // treat profile as fresh for 30 seconds after any update
  });

  // If we fetched the profile but full_name is missing, try to backfill it from the auth metadata.
  React.useEffect(() => {
    if (
      user &&
      profile &&
      !(profile as any).full_name &&
      (user.user_metadata as any)?.full_name
    ) {
      console.log(
        "[OnboardingGate] backfilling full_name from metadata",
        (user.user_metadata as any).full_name
      );
      supabase
        .from("profiles")
        .update({ full_name: (user.user_metadata as any).full_name } as any)
        .eq("user_id", user.id)
        .then(({ data, error }) => {
          console.log("[OnboardingGate] full_name patch result:", data, "error:", error);
          if (data) {
            queryClient.setQueryData(["profile", user.id], (old: any) => ({
              ...old,
              full_name: (user.user_metadata as any).full_name,
            }));
          }
        });
    }
  }, [user, profile, queryClient]);

  // Show spinner while auth or profile is loading — never redirect before confirmed data
  if (authLoading || (user && profileLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth/login" replace />;

  // Log for debugging value read by gate
  console.log("[OnboardingGate] profileLoading:", profileLoading, "profile:", profile, "onboarding_complete:", (profile as any)?.onboarding_complete);

  // Determine onboarding_complete value explicitly
  const onboardingComplete = (profile as any)?.onboarding_complete;

  // Only redirect if we have a profile AND onboarding_complete is explicitly false
  // If the field is undefined/missing, wait — do not redirect
  if (!profile) {
    return <Navigate to="/auth/onboarding" replace />;
  }

  if (onboardingComplete === false) {
    return <Navigate to="/auth/onboarding" replace />;
  }

  // onboarding_complete is true OR the field is present but undefined
  // In all other cases proceed to dashboard

  return <>{children}</>;
}

function AuthRedirect({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return null;
  if (session) return <Navigate to="/" replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Auth routes */}
            <Route path="/auth/register" element={<AuthRedirect><Register /></AuthRedirect>} />
            <Route path="/auth/login" element={<AuthRedirect><Login /></AuthRedirect>} />
            <Route path="/auth/verify" element={<VerifyOTP />} />
            <Route path="/auth/onboarding" element={<Onboarding />} />
            <Route path="/auth/forgot-password" element={<ForgotPassword />} />
            <Route path="/auth/reset-email-sent" element={<ResetEmailSent />} />
            <Route path="/auth/reset-password" element={<ResetPassword />} />
            <Route path="/auth/reset-success" element={<ResetSuccess />} />
            {/* Legacy /auth redirect */}
            <Route path="/auth" element={<Navigate to="/auth/login" replace />} />

            {/* Protected routes */}
            <Route element={<OnboardingGate><ProtectedRoutes /></OnboardingGate>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/journal" element={<Journal />} />
              <Route path="/journal/new" element={<NewTrade />} />
              <Route path="/journal/missed" element={<MissedTrade />} />
              <Route path="/journal/missed/edit" element={<EditMissedTrade />} />
              <Route path="/narrative" element={<Narrative />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
