import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Gift, 
  Users, 
  DollarSign, 
  Copy,
  Share2,
  UserPlus,
  TrendingUp
} from "lucide-react";

export default function Referrals() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, toast]);

  const { data: referrals, isLoading: referralsLoading } = useQuery({
    queryKey: ["/api/referrals"],
    enabled: isAuthenticated,
  });

  const copyReferralLink = () => {
    if (!user?.referralCode) return;

    const referralLink = `${window.location.origin}?ref=${user.referralCode}`;
    navigator.clipboard.writeText(referralLink);
    toast({
      title: "Copied!",
      description: "Referral link copied to clipboard",
    });
  };

  const shareReferralLink = async () => {
    if (!user?.referralCode) return;

    const referralLink = `${window.location.origin}?ref=${user.referralCode}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join AgentHub Nigeria',
          text: 'Get ₦1,000 bonus when you join AgentHub Nigeria!',
          url: referralLink,
        });
      } catch (err) {
        copyReferralLink();
      }
    } else {
      copyReferralLink();
    }
  };

  const totalEarned = Array.isArray(referrals) ? referrals.reduce((sum: number, ref: any) => 
    sum + parseFloat(ref.bonus || "0"), 0) : 0;

  // Add skeleton loading for referrals page
  if (referralsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Skeleton className="h-10 w-48 mb-2" />
            <Skeleton className="h-6 w-96" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="p-6">
                <Skeleton className="h-5 w-32 mb-4" />
                <Skeleton className="h-10 w-24 mb-2" />
                <Skeleton className="h-4 w-full" />
              </Card>
            ))}
          </div>

          <Card className="p-6 mb-8">
            <Skeleton className="h-6 w-48 mb-4" />
            <Skeleton className="h-12 w-full mb-4" />
            <Skeleton className="h-10 w-32" />
          </Card>

          <Card className="p-6">
            <Skeleton className="h-6 w-48 mb-6" />
            {[...Array(3)].map((_, i) => ( // Reduced to 3 for visual balance, can be adjusted
              <div key={i} className="flex items-center justify-between p-4 border-b last:border-b-0">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div>
                    <Skeleton className="h-5 w-32 mb-2" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <Skeleton className="h-6 w-20" />
              </div>
            ))}
          </Card>
        </main>
        <Footer />
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="referrals-title">
            Referral Program
          </h1>
          <p className="text-muted-foreground" data-testid="referrals-description">
            Refer friends and earn 500 points for each successful signup. They get 1,000 points too! Points can be converted to Naira real money when the platform is ready to start paying users.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Stats Cards */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="total-referrals">
                {referralsLoading ? "-" : Array.isArray(referrals) ? referrals.length : 0}
              </div>
              <p className="text-xs text-green-600 mt-1">+3 this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Earned</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="total-earned">
                ₦{totalEarned}
              </div>
              <p className="text-xs text-green-600 mt-1">₦1,500 this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">68%</div>
              <p className="text-xs text-green-600 mt-1">+12% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Your Code</CardTitle>
              <Gift className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="referral-code">
                {user?.referralCode || "Loading..."}
              </div>
              <p className="text-xs text-muted-foreground mt-1">132 clicks this month</p>
            </CardContent>
          </Card>
        </div>

        {/* Referral Link Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Your Referral Link</CardTitle>
            <p className="text-sm text-muted-foreground">
              Share this link with friends to earn 500 points for each signup
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex space-x-2">
              <div className="flex-1">
                <Label htmlFor="referral-link">Referral Link</Label>
                <Input
                  id="referral-link"
                  value={user?.referralCode ? `${window.location.origin}?ref=${user.referralCode}` : ""}
                  readOnly
                  className="mt-1"
                  data-testid="referral-link-input"
                />
              </div>
            </div>

            <div className="flex space-x-2">
              <Button onClick={copyReferralLink} variant="outline" className="flex-1" data-testid="button-copy">
                <Copy className="h-4 w-4 mr-2" />
                Copy Link
              </Button>
              <Button onClick={shareReferralLink} className="flex-1" data-testid="button-share">
                <Share2 className="h-4 w-4 mr-2" />
                Share Link
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* How It Works */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>How It Works</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Share2 className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">1. Share Your Link</h3>
                <p className="text-sm text-muted-foreground">
                  Send your unique referral link to friends and family
                </p>
              </div>

              <div className="text-center p-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <UserPlus className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">2. They Sign Up</h3>
                <p className="text-sm text-muted-foreground">
                  Your friend creates an account using your link
                </p>
              </div>

              <div className="text-center p-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Gift className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">3. You Both Earn</h3>
                <p className="text-sm text-muted-foreground">
                  You get 500 points, they get 1,000 points welcome bonus
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Referral History */}
        <Card>
          <CardHeader>
            <CardTitle>Referral History</CardTitle>
          </CardHeader>
          <CardContent>
            {referralsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : Array.isArray(referrals) && referrals.length > 0 ? (
              <div className="space-y-4">
                {referrals.map((referral: any) => (
                  <div 
                    key={referral.id} 
                    className="flex items-center justify-between p-4 border border-border rounded-lg"
                    data-testid={`referral-${referral.id}`}
                  >
                    <div>
                      <p className="font-medium">Referral #{referral.id.slice(-6)}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(referral.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-green-600">+{referral.bonus} pts</p>
                      <Badge variant={referral.status === 'paid' ? 'default' : 'secondary'}>
                        {referral.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12" data-testid="no-referrals">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No referrals yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start referring friends to earn bonuses!
                </p>
                <Button onClick={shareReferralLink} data-testid="button-start-referring">
                  Share Your Link
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}