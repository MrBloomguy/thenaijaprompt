
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Shield, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function AdminLogin() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [setupNeeded, setSetupNeeded] = useState<boolean | null>(null);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [checkingSetup, setCheckingSetup] = useState(true);

  // Check if setup is needed
  useEffect(() => {
    const checkSetup = async () => {
      setCheckingSetup(true);
      try {
        const response = await apiRequest("GET", "/api/admin/setup-needed");
        const data = await response.json();
        setSetupNeeded(data.setupNeeded);
      } catch (error) {
        console.error("Failed to check setup status:", error);
        // Default to login form if check fails
        setSetupNeeded(false);
        toast({
          title: "Connection Issue",
          description: "Defaulting to login. If you need to create an account, refresh the page.",
          variant: "default",
        });
      } finally {
        setCheckingSetup(false);
      }
    };
    checkSetup();
  }, []);

  // If already authenticated, check if admin and redirect
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.email === "bloombetgaming@gmail.com") {
        navigate("/admin-dashboard");
      } else {
        toast({
          title: "Access Denied",
          description: "You don't have admin privileges.",
          variant: "destructive",
        });
      }
    }
  }, [isAuthenticated, user, navigate, toast]);

  const handleAdminSignup = async () => {
    if (email !== "bloombetgaming@gmail.com") {
      toast({
        title: "Access Denied",
        description: "Only authorized admin email can access this area.",
        variant: "destructive",
      });
      return;
    }

    if (!password || password.length < 8) {
      toast({
        title: "Error",
        description: "Password must be at least 8 characters long.",
        variant: "destructive",
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await apiRequest("POST", "/api/admin/signup", { email, password, role: "super_admin" });

      toast({
        title: "Success",
        description: "Admin account created! Please sign in.",
      });
      
      setSetupNeeded(false);
      setConfirmPassword("");
    } catch (error: any) {
      toast({
        title: "Signup Failed",
        description: error.message || "Failed to create admin account.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminLogin = async () => {
    if (email !== "bloombetgaming@gmail.com") {
      toast({
        title: "Access Denied",
        description: "Only authorized admin email can access this area.",
        variant: "destructive",
      });
      return;
    }

    if (!password) {
      toast({
        title: "Error",
        description: "Please enter your password.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/admin/signin", { email, password });
      const data = await response.json();

      if (data.message === 'Admin login successful') {
        toast({
          title: "Success",
          description: "Welcome back, Admin!",
        });
        
        // Store admin session
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminData', JSON.stringify(data.admin));
        
        navigate("/admin-dashboard");
      }
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <Shield className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Admin Access</CardTitle>
          <CardDescription>
            Sign in with your admin credentials
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {checkingSetup ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-sm text-muted-foreground">Checking setup status...</p>
            </div>
          ) : setupNeeded ? (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                No admin account exists. Create one to get started.
              </p>
              <div className="space-y-2">
                <Label htmlFor="email">Admin Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="bloombetgaming@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    data-testid="input-admin-email"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password (min 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                    data-testid="input-admin-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAdminSignup()}
                />
              </div>

              <Button 
                className="w-full" 
                onClick={handleAdminSignup}
                disabled={isLoading || !email || !password || !confirmPassword}
              >
                {isLoading ? "Creating Account..." : "Create Admin Account"}
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="email">Admin Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="bloombetgaming@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    data-testid="input-admin-email"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                    onKeyDown={(e) => e.key === "Enter" && handleAdminLogin()}
                    data-testid="input-admin-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                    data-testid="button-toggle-password"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button 
                className="w-full" 
                onClick={handleAdminLogin}
                disabled={isLoading || !email || !password}
                data-testid="button-admin-login"
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </>
          )}

          <p className="text-xs text-center text-muted-foreground">
            Only authorized personnel can access this area. No email confirmation required.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
