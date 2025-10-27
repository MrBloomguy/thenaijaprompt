import { useEffect, useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { 
  CreditCard, 
  Wallet, 
  Clock, 
  Star, 
  Shield,
  ArrowLeft,
  CheckCircle
} from "lucide-react";

export default function Checkout() {
  const { agentId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [paymentMethod, setPaymentMethod] = useState("balance");
  const [sessionDuration, setSessionDuration] = useState("1");
  const [isProcessing, setIsProcessing] = useState(false);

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

  const { data: agent, isLoading: agentLoading } = useQuery({
    queryKey: ["/api/agents", agentId],
    enabled: !!agentId,
  });

  const { data: rating } = useQuery({
    queryKey: ["/api/agents", agentId, "rating"],
    enabled: !!agentId,
  });

  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      await apiRequest("POST", "/api/agent-sessions", sessionData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Session started successfully!",
      });
      // Redirect to agent interaction page (would be implemented)
      window.location.href = `/agent/${agentId}`;
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to start session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const calculateCost = () => {
    if (!agent) return 0;

    if (agent.pricePerSession) {
      return parseFloat(agent.pricePerSession);
    } else if (agent.pricePerHour) {
      return parseFloat(agent.pricePerHour) * parseFloat(sessionDuration);
    }
    return 0;
  };

  const handlePayment = async () => {
    if (!agent || !user) return;

    const cost = calculateCost();

    if (paymentMethod === "balance") {
      const userBalance = parseFloat(user.balance || "0");
      if (userBalance < cost) {
        toast({
          title: "Insufficient Balance",
          description: "Please add funds to your wallet or choose a different payment method.",
          variant: "destructive",
        });
        return;
      }

      // Process payment with wallet balance
      setIsProcessing(true);
      try {
        await createSessionMutation.mutateAsync({
          agentId: agent.id,
          duration: agent.pricePerSession ? null : parseInt(sessionDuration) * 60,
          cost: cost.toFixed(2),
          paymentStatus: "paid",
        });
      } catch (error) {
        console.error("Payment failed:", error);
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    if (paymentMethod === "flutterwave") {
      setIsProcessing(true);
      try {
        const response = await fetch("/api/payment/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            amount: cost.toFixed(2),
            agentId: agent.id,
            sessionDuration: agent.pricePerSession ? null : parseInt(sessionDuration) * 60,
          }),
        });

        if (!response.ok) throw new Error("Failed to initialize payment");

        const paymentData = await response.json();

        if (paymentData.status === 'success') {
          // Redirect to Flutterwave payment page
          window.location.href = paymentData.data.link;
        } else {
          throw new Error("Payment initialization failed");
        }
      } catch (error) {
        console.error("Payment initialization failed:", error);
        toast({
          title: "Payment Error",
          description: "Failed to initialize payment. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsProcessing(false);
      }
    }
  };

  if (agentLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="h-64 bg-muted rounded-xl" />
              </div>
              <div className="space-y-4">
                <div className="h-48 bg-muted rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-16" data-testid="agent-not-found">
            <h1 className="text-2xl font-bold text-foreground mb-4">Agent not found</h1>
            <p className="text-muted-foreground mb-8">The agent you're trying to checkout doesn't exist.</p>
            <Link href="/discover">
              <Button data-testid="button-back-discover">Back to Discover</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const cost = calculateCost();
  const userBalance = parseFloat(user?.balance || "0");

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Link href={`/agent/${agentId}`}>
            <Button variant="outline" size="sm" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Agent
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="checkout-title">Checkout</h1>
            <p className="text-muted-foreground" data-testid="checkout-description">
              Complete your purchase to start using this agent
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Agent Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Agent Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Agent Info */}
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-xl">{agent?.title?.charAt(0) || 'A'}</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-1" data-testid="agent-title">
                    {agent.title}
                  </h3>
                  <Badge variant="outline" className="mb-2" data-testid="agent-category">
                    {agent.category}
                  </Badge>
                  <p className="text-sm text-muted-foreground line-clamp-2" data-testid="agent-description">
                    {agent.description}
                  </p>
                </div>
              </div>

              {/* Creator Info */}
              <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={agent.creator?.profileImageUrl} />
                  <AvatarFallback>{agent.creator?.firstName?.[0] || 'C'}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-sm" data-testid="creator-name">
                    {agent.creator?.firstName} {agent.creator?.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">Creator</p>
                </div>
              </div>

              {/* Agent Stats */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span data-testid="agent-rating">
                    {rating?.rating.toFixed(1) || '0.0'} ({rating?.count || 0} reviews)
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span data-testid="response-time">~{agent.responseTime}min response</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span data-testid="problems-solved">{agent.problemsSolved} problems solved</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="h-4 w-4 text-blue-600" />
                  <span>Verified Creator</span>
                </div>
              </div>

              {/* Pricing Options */}
              {agent.pricePerHour && !agent.pricePerSession && (
                <div>
                  <Label htmlFor="duration" className="text-sm font-medium">Session Duration</Label>
                  <RadioGroup 
                    value={sessionDuration} 
                    onValueChange={setSessionDuration}
                    className="mt-2"
                    data-testid="duration-options"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="0.5" id="30min" />
                      <Label htmlFor="30min" className="text-sm">30 minutes - ₦{(parseFloat(agent.pricePerHour) * 0.5).toFixed(0)}</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="1" id="1hr" />
                      <Label htmlFor="1hr" className="text-sm">1 hour - ₦{agent.pricePerHour}</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="2" id="2hr" />
                      <Label htmlFor="2hr" className="text-sm">2 hours - ₦{(parseFloat(agent.pricePerHour) * 2).toFixed(0)}</Label>
                    </div>
                  </RadioGroup>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Section */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Order Summary */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Service</span>
                  <span data-testid="service-type">
                    {agent.pricePerSession ? 'One-time session' : `${sessionDuration} hour${parseFloat(sessionDuration) !== 1 ? 's' : ''}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Rate</span>
                  <span data-testid="rate">
                    ₦{agent.pricePerHour || agent.pricePerSession}{agent.pricePerHour ? '/hour' : '/session'}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-lg" data-testid="total-cost">₦{cost.toFixed(2)}</span>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <Label className="text-sm font-medium mb-3 block">Payment Method</Label>
                <RadioGroup 
                  value={paymentMethod} 
                  onValueChange={setPaymentMethod}
                  className="space-y-3"
                  data-testid="payment-methods"
                >
                  <div className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                    <RadioGroupItem value="balance" id="balance" />
                    <div className="flex items-center space-x-2 flex-1">
                      <Wallet className="h-5 w-5 text-green-600" />
                      <div className="flex-1">
                        <Label htmlFor="balance" className="text-sm font-medium">Wallet Balance</Label>
                        <p className="text-xs text-muted-foreground" data-testid="wallet-balance">
                          Available: ₦{user?.balance || '0.00'}
                        </p>
                      </div>
                    </div>
                    {userBalance >= cost && (
                      <Badge variant="default" className="bg-green-100 text-green-800">Sufficient</Badge>
                    )}
                    {userBalance < cost && (
                      <Badge variant="destructive" className="text-xs">Insufficient</Badge>
                    )}
                  </div>

                  <div className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                    <RadioGroupItem value="flutterwave" id="flutterwave" />
                    <div className="flex items-center space-x-2 flex-1">
                      <CreditCard className="h-5 w-5 text-primary" />
                      <div className="flex-1">
                        <Label htmlFor="flutterwave" className="text-sm font-medium">
                          Credit/Debit Card
                        </Label>
                        <p className="text-xs text-muted-foreground">Pay securely with Flutterwave</p>
                      </div>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {/* Add Funds Option */}
              {paymentMethod === "balance" && userBalance < cost && (
                <Card className="bg-muted/50 border-dashed">
                  <CardContent className="p-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-3">
                        You need ₦{(cost - userBalance).toFixed(2)} more to complete this purchase.
                      </p>
                      <Button variant="outline" size="sm" disabled data-testid="button-add-funds">
                        Add Funds (Coming Soon)
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Payment Button */}
              <Button 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={handlePayment}
                disabled={
                  isProcessing || 
                  (paymentMethod === "balance" && userBalance < cost) ||
                  createSessionMutation.isPending
                }
                data-testid="button-complete-payment"
              >
                {isProcessing || createSessionMutation.isPending ? (
                  "Processing..."
                ) : paymentMethod === "flutterwave" ? (
                  `Pay with Flutterwave - ₦${cost.toFixed(2)}`
                ) : (
                  `Complete Payment - ₦${cost.toFixed(2)}`
                )}
              </Button>

              {/* Security Note */}
              <div className="flex items-center space-x-2 text-xs text-muted-foreground p-3 bg-muted/30 rounded-lg">
                <Shield className="h-4 w-4" />
                <span>Your payment is secure and encrypted. Money-back guarantee if you're not satisfied.</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}