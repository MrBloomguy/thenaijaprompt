
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, ArrowLeft, Wallet } from "lucide-react";

export default function PaymentSuccess() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [location] = useLocation();
  const [paymentStatus, setPaymentStatus] = useState<'verifying' | 'success' | 'failed'>('verifying');

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const txRef = urlParams.get('tx_ref');
    
    if (txRef) {
      // Verify payment
      fetch(`/api/payment/verify/${txRef}`, {
        credentials: 'include'
      })
      .then(response => response.json())
      .then(data => {
        if (data.status === 'completed') {
          setPaymentStatus('success');
          toast({
            title: "Payment Successful",
            description: "Your payment has been processed successfully!",
          });
        } else {
          setPaymentStatus('failed');
        }
      })
      .catch(() => {
        setPaymentStatus('failed');
      });
    }
  }, [toast]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Card className="text-center">
          <CardHeader className="pb-4">
            {paymentStatus === 'verifying' && (
              <>
                <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                <CardTitle className="text-2xl">Verifying Payment...</CardTitle>
              </>
            )}
            
            {paymentStatus === 'success' && (
              <>
                <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                <CardTitle className="text-2xl text-green-600">Payment Successful!</CardTitle>
              </>
            )}
            
            {paymentStatus === 'failed' && (
              <>
                <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl text-red-600">✕</span>
                </div>
                <CardTitle className="text-2xl text-red-600">Payment Failed</CardTitle>
              </>
            )}
          </CardHeader>
          
          <CardContent className="space-y-6">
            {paymentStatus === 'success' && (
              <>
                <p className="text-muted-foreground">
                  Your payment has been processed successfully and your wallet has been updated.
                </p>
                <div className="flex gap-4 justify-center">
                  <Link href="/wallet">
                    <Button className="gap-2">
                      <Wallet className="h-4 w-4" />
                      View Wallet
                    </Button>
                  </Link>
                  <Link href="/discover">
                    <Button variant="outline" className="gap-2">
                      <ArrowLeft className="h-4 w-4" />
                      Continue Shopping
                    </Button>
                  </Link>
                </div>
              </>
            )}
            
            {paymentStatus === 'failed' && (
              <>
                <p className="text-muted-foreground">
                  There was an issue processing your payment. Please try again or contact support.
                </p>
                <div className="flex gap-4 justify-center">
                  <Link href="/wallet">
                    <Button>Try Again</Button>
                  </Link>
                  <Link href="/discover">
                    <Button variant="outline" className="gap-2">
                      <ArrowLeft className="h-4 w-4" />
                      Back to Discover
                    </Button>
                  </Link>
                </div>
              </>
            )}
            
            {paymentStatus === 'verifying' && (
              <p className="text-muted-foreground">
                Please wait while we verify your payment...
              </p>
            )}
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
