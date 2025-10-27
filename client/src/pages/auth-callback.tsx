import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function AuthCallback() {
  const { toast } = useToast();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');

        if (accessToken && refreshToken) {
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (error) {
            console.error('Auth callback error:', error);
            toast({
              title: "Verification Error",
              description: "Failed to verify your email. Please try again.",
              variant: "destructive",
            });
            setTimeout(() => {
              window.location.href = '/';
            }, 2000);
            return;
          }

          toast({
            title: "Success!",
            description: "Your email has been verified. Welcome to NaijaPrompt!",
          });

          setTimeout(() => {
            window.location.href = '/dashboard'; // Redirect to dashboard
          }, 1500);
        } else {
          window.location.href = '/';
        }
      } catch (error) {
        console.error('Auth callback error:', error);
        toast({
          title: "Error",
          description: "Something went wrong during verification.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
      }
    };

    handleCallback();
  }, [toast]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <h2 className="text-xl font-semibold text-foreground">Verifying your email...</h2>
        <p className="text-muted-foreground">Please wait while we complete your registration.</p>
      </div>
    </div>
  );
}