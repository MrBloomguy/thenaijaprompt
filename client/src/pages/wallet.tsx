import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Wallet, 
  Plus, 
  Minus, 
  CreditCard, 
  ArrowUpRight, 
  ArrowDownLeft,
  Clock,
  Award
} from "lucide-react";

export default function WalletPage() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [depositAmount, setDepositAmount] = useState("");
  const [depositMethod, setDepositMethod] = useState("flutterwave");

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["/api/wallet/transactions"],
    enabled: isAuthenticated,
  });

  const depositMutation = useMutation({
    mutationFn: async (data: { amount: string; method: string }) => {
      if (data.method === 'flutterwave') {
        const response = await fetch("/api/payment/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            amount: data.amount,
            agentId: null, // No agent for wallet deposits
          }),
        });

        if (!response.ok) throw new Error("Failed to initialize payment");

        const paymentData = await response.json();
        if (paymentData.status === 'success') {
          window.location.href = paymentData.data.link;
        }
        return paymentData;
      } else {
        const response = await fetch("/api/wallet/deposit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ 
            amount: data.amount,
            reference: `DEP_${Date.now()}`
          }),
        });

        if (!response.ok) throw new Error("Failed to process deposit");
        return response.json();
      }
    },
    onSuccess: (data, variables) => {
      if (variables.method !== 'flutterwave') {
        toast({
          title: "Success",
          description: "Deposit processed successfully",
        });
        setDepositAmount("");
        queryClient.invalidateQueries({ queryKey: ["/api/wallet/transactions"] });
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process deposit",
        variant: "destructive",
      });
    },
  });

  const handleDeposit = () => {
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }
    depositMutation.mutate({ amount: depositAmount, method: depositMethod });
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "deposit":
      case "bonus":
        return <ArrowDownLeft className="h-4 w-4 text-green-600" />;
      case "withdrawal":
      case "payment":
        return <ArrowUpRight className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case "deposit":
      case "bonus":
        return "text-green-600";
      case "withdrawal":
      case "payment":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Skeleton className="h-10 w-32 mb-2" />
            <Skeleton className="h-6 w-96" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6">
                <Skeleton className="h-6 w-48 mb-4" />
                <Skeleton className="h-16 w-48 mb-4" />
                <div className="flex gap-4">
                  <Skeleton className="h-10 w-32" />
                  <Skeleton className="h-10 w-32" />
                </div>
              </Card>

              <Card className="p-6">
                <Skeleton className="h-6 w-48 mb-6" />
                {[...Array(8)].map((_, i) => (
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
            </div>

            <div className="space-y-6">
              <Card className="p-6">
                <Skeleton className="h-6 w-32 mb-4" />
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="mb-4">
                    <Skeleton className="h-4 w-24 mb-2" />
                    <Skeleton className="h-6 w-full" />
                  </div>
                ))}
              </Card>
            </div>
          </div>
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
          <h1 className="text-3xl font-bold text-foreground mb-2">
            My Wallet
          </h1>
          <p className="text-muted-foreground">
            Manage your account balance and view transaction history
          </p>
        </div>

        {/* Balance Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                Wallet Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary mb-4">
                ₦{user?.balance || "0"}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-yellow-500" />
                Points Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-yellow-600 mb-4">
                {user?.points || 0} pts
              </div>
              <p className="text-sm text-muted-foreground">
                Earn points through daily logins, referrals, and activities
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Deposit Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Add Funds to Wallet</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="deposit-amount">Deposit Amount</Label>
                <Input
                  id="deposit-amount"
                  type="number"
                  placeholder="Enter amount"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label className="text-sm font-medium">Payment Method</Label>
                <div className="grid grid-cols-1 gap-2 mt-2">
                  <label className="flex items-center space-x-2 p-3 border border-border rounded-lg cursor-pointer hover:bg-muted/50">
                    <input
                      type="radio"
                      name="depositMethod"
                      value="flutterwave"
                      checked={depositMethod === "flutterwave"}
                      onChange={(e) => setDepositMethod(e.target.value)}
                      className="text-primary"
                    />
                    <CreditCard className="h-4 w-4 text-primary" />
                    <div className="flex-1">
                      <span className="text-sm font-medium">Card Payment</span>
                      <p className="text-xs text-muted-foreground">Pay with debit/credit card via Flutterwave</p>
                    </div>
                  </label>
                </div>
              </div>

              <Button 
                onClick={handleDeposit}
                disabled={depositMutation.isPending}
                className="w-full gap-2"
              >
                <Plus className="h-4 w-4" />
                {depositMutation.isPending ? "Processing..." : `Deposit ₦${depositAmount || '0'}`}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card>
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
          </CardHeader>
          <CardContent>
            {Array.isArray(transactions) && transactions.length > 0 ? (
              <div className="space-y-4">
                {transactions.map((transaction: any) => (
                  <div 
                    key={transaction.id} 
                    className="flex items-center justify-between p-4 border border-border rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      {getTransactionIcon(transaction.type)}
                      <div>
                        <p className="font-medium capitalize">{transaction.type}</p>
                        <p className="text-sm text-muted-foreground">
                          {transaction.description}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(transaction.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium ${getTransactionColor(transaction.type)}`}>
                        {transaction.type === 'deposit' || transaction.type === 'bonus' ? '+' : '-'}
                        ₦{transaction.amount}
                      </p>
                      <Badge variant={transaction.status === 'completed' ? 'default' : 'secondary'}>
                        {transaction.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No transactions yet</h3>
                <p className="text-muted-foreground">
                  Your transaction history will appear here
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}