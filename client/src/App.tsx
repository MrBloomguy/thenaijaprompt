import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import { ThemeProvider } from "@/contexts/ThemeContext";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Profile from "@/pages/profile";
import Discover from "@/pages/discover";
import AgentDetail from "@/pages/agent-detail";
import SolverMeter from "@/pages/solver-meter";
import CreatorDashboard from "@/pages/creator-dashboard";
import Checkout from "@/pages/checkout";
import Referrals from "@/pages/referrals";
import WalletPage from "@/pages/wallet";
import NotificationsPage from "@/pages/notifications";
import Chat from "@/pages/chat";
import Support from "@/pages/support";
import HelpCenter from "@/pages/help-center";
import Contact from "@/pages/contact";
import Community from "@/pages/community";
import ApiDocs from "@/pages/api-docs";
import TermsOfService from "@/pages/terms-of-service";
import PrivacyPolicy from "@/pages/privacy-policy";
import CookiePolicy from "@/pages/cookie-policy";
import GDPR from "@/pages/gdpr";
import Settings from "@/pages/settings";
import AuthCallback from "@/pages/auth-callback";
import AdminLogin from "@/pages/admin-login";
import AdminDashboard from "@/pages/admin-dashboard";
import { lazy } from "react";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  
  // Set up global notification listener
  useNotifications();

  return (
    <Switch>
      {/* Auth callback route */}
      <Route path="/auth/callback" component={AuthCallback} />

      {/* Admin login route */}
      <Route path="/admin-login" component={AdminLogin} />

      {/* Routes available to everyone */}
      <Route path="/discover" component={Discover} />
      <Route path="/agent/:id" component={AgentDetail} />
      <Route path="/solver-meter" component={SolverMeter} />

      {/* Support and Legal Pages */}
      <Route path="/support" component={Support} />
      <Route path="/help" component={HelpCenter} />
      <Route path="/help-center" component={HelpCenter} />
      <Route path="/contact" component={Contact} />
      <Route path="/community" component={Community} />
      <Route path="/api-docs" component={ApiDocs} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/terms-of-service" component={TermsOfService} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/cookies" component={CookiePolicy} />
      <Route path="/cookie-policy" component={CookiePolicy} />
      <Route path="/gdpr" component={GDPR} />

      {/* Admin Dashboard - accessible with admin token */}
      <Route path="/admin-dashboard" component={AdminDashboard} />

      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Profile} />
          <Route path="/home" component={Home} />
          <Route path="/profile" component={Profile} />
          <Route path="/creator" component={CreatorDashboard} />
          <Route path="/creator-dashboard" component={CreatorDashboard} />
          <Route path="/checkout/:agentId" component={Checkout} />
          <Route path="/referrals" component={Referrals} />
          <Route path="/wallet" component={WalletPage} />
          <Route path="/notifications" component={NotificationsPage} />
          <Route path="/settings" component={Settings} />
          <Route path="/chat/:agentId" component={Chat} />
          <Route path="/analytics" component={lazy(() => import("@/pages/analytics"))} />
          <Route path="/leaderboard" component={lazy(() => import("@/pages/leaderboard"))} />
          <Route path="/payment/success" component={lazy(() => import("./pages/payment-success"))} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;