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

      // Merge with existing cache so partial updates don't wipe truthy values
      const old = queryClient.getQueryData(["profile", user?.id]) as any;
      const merged = { ...old, ...data };

      console.log(
        "[OnboardingGate] fetched from DB:",
        JSON.stringify(data),
        "| merged with cache:",
        JSON.stringify(merged)
      );

      return merged;
    },
    enabled: !!user,
    // Treat profile as fresh for 30 seconds to prevent background refetch
    // racing with the onboarding save and re-triggering the onboarding redirect
    staleTime: 30000,
  });

  // If the profile exists but full_name is missing, try to backfill it from
  // Supabase auth metadata as a safety net. This handles the edge case where
  // the email verification link opened in a new tab and localStorage was not
  // available to carry the name through to Onboarding.tsx.
  React.useEffect(() => {
    if (
      user &&
      profile &&
      !(profile as any).full_name &&
      (user.user_metadata as any)?.full_name
    ) {
      console.log(
        "[OnboardingGate] backfilling full_name from auth metadata:",
        (user.user_metadata as any).full_name
      );
      supabase
        .from("profiles")
        .update({ full_name: (user.user_metadata as any).full_name } as any)
        .eq("user_id", user.id)
        .then(({ error }) => {
          if (!error) {
            queryClient.setQueryData(["profile", user.id], (old: any) => ({
              ...old,
              full_name: (user.user_metadata as any).full_name,
            }));
          }
        });
    }
  }, [user, profile]);

  // Show spinner while auth or profile is resolving
  if (authLoading || (user && profileLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Not logged in — send to login
  if (!user) return <Navigate to="/auth/login" replace />;

  // Profile not yet loaded — send to onboarding
  if (!profile) {
    console.log("[OnboardingGate] no profile found — redirecting to onboarding");
    return <Navigate to="/auth/onboarding" replace />;
  }

  const onboardingComplete = (profile as any)?.onboarding_complete;

  console.log("[OnboardingGate] onboarding_complete:", onboardingComplete);

  // Only redirect to onboarding if explicitly false.
  // null, undefined, or true all pass through — this prevents a race condition
  // where a freshly created profile row is read before onboarding_complete
  // has been written, causing an infinite onboarding loop.
  if (onboardingComplete === false) {
    console.log("[OnboardingGate] onboarding not complete — redirecting");
    return <Navigate to="/auth/onboarding" replace />;
  }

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