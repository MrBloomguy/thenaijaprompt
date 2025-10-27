import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import AgentCard from "@/components/agent-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { Search, Star, TrendingUp, Gift } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Check for referral code in URL
    const urlParams = new URLSearchParams(window.location.search);
    const referralCode = urlParams.get("ref");

    if (referralCode && isAuthenticated) {
      // Process referral if user is authenticated
      fetch("/api/referrals/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ referrerCode: referralCode }),
      }).catch((error) => {
        console.error("Failed to process referral:", error);
      });

      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [isAuthenticated]);

  const [searchQuery, setSearchQuery] = useState("");

  const { data: featuredAgents, isLoading: featuredLoading } = useQuery({
    queryKey: ["/api/agents", { featured: true, limit: 2 }],
  });

  const { data: recentAgents, isLoading: recentLoading } = useQuery({
    queryKey: ["/api/agents", { limit: 4, sortBy: "newest" }],
  });

  const { data: topAgents } = useQuery({
    queryKey: ["/api/solver-meter", { limit: 3 }],
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/discover?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const isLoading = featuredLoading || recentLoading; // Combine loading states

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Skeleton className="h-10 w-48 mb-2" />
            <Skeleton className="h-6 w-96" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
                <Skeleton className="h-10 w-24 mb-1" />
                <Skeleton className="h-4 w-full" />
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card className="p-6">
              <Skeleton className="h-6 w-48 mb-6" />
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 mb-4">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div className="flex-1">
                    <Skeleton className="h-5 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              ))}
            </Card>

            <Card className="p-6">
              <Skeleton className="h-6 w-48 mb-6" />
              <Skeleton className="h-64 w-full" />
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 to-orange-500/5 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1
              className="text-4xl md:text-6xl font-bold text-foreground mb-6"
              data-testid="hero-title"
            >
              Welcome back, {user?.firstName || "Creator"}!
            </h1>
            <p
              className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto"
              data-testid="hero-description"
            >
              Continue exploring and using your favorite AI agents. Your points:{" "}
              {user?.balance || "0"} pts
              <br />
              <small className="text-muted-foreground">
                Points can be converted to Naira when the platform is ready to
                start paying users.
              </small>
            </p>
            <form
              onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-lg mx-auto"
            >
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search AI agents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
              <Button
                type="submit"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-search"
              >
                Search
              </Button>
            </form>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Featured Agents */}
        <section className="mb-12">
          <div className="flex items-center mb-6">
            <Star className="text-primary mr-2" />
            <h2
              className="text-2xl font-bold text-foreground"
              data-testid="featured-title"
            >
              Featured
            </h2>
          </div>
          {featuredLoading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-48 bg-muted animate-pulse rounded-xl"
                  data-testid={`skeleton-featured-${i}`}
                />
              ))}
            </div>
          ) : featuredAgents && featuredAgents.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {featuredAgents.map((agent: any, index: number) => (
                <Card
                  key={agent.id}
                  className={`p-6 text-white relative overflow-hidden cursor-pointer ${
                    index === 0
                      ? "bg-gradient-to-r from-blue-500 to-blue-600"
                      : "bg-gradient-to-r from-green-500 to-green-600"
                  }`}
                  data-testid={`card-featured-${agent.id}`}
                >
                  <Link href={`/agent/${agent.id}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <span className="bg-white bg-opacity-20 text-xs px-2 py-1 rounded-full">
                            Featured
                          </span>
                        </div>
                        <h3
                          className="text-xl font-bold mb-2"
                          data-testid={`text-agent-title-${agent.id}`}
                        >
                          {agent.title}
                        </h3>
                        <p
                          className="opacity-80 text-sm mb-4"
                          data-testid={`text-agent-description-${agent.id}`}
                        >
                          {agent.description}
                        </p>
                        <Button
                          variant="secondary"
                          className="bg-white text-blue-600 hover:bg-blue-50"
                          data-testid={`button-try-${agent.id}`}
                        >
                          TRY IT NOW
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-4">
                        <span data-testid={`text-problems-solved-${agent.id}`}>
                          {agent.problemsSolved} problems solved
                        </span>
                        <span data-testid={`text-price-${agent.id}`}>
                          ₦{agent.pricePerHour}/hr
                        </span>
                      </div>
                    </div>
                  </Link>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12" data-testid="no-featured-agents">
              <p className="text-muted-foreground">
                No featured agents available at the moment.
              </p>
            </div>
          )}
        </section>

        {/* Recent Agents */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2
              className="text-2xl font-bold text-foreground"
              data-testid="recent-title"
            >
              Recent
            </h2>
            <Link href="/discover">
              <Button variant="outline" size="sm" data-testid="link-view-all">
                View All
              </Button>
            </Link>
          </div>
          {recentLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-64 bg-muted animate-pulse rounded-xl"
                  data-testid={`skeleton-recent-${i}`}
                />
              ))}
            </div>
          ) : recentAgents && recentAgents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentAgents.map((agent: any) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12" data-testid="no-recent-agents">
              <p className="text-muted-foreground">
                No recent agents available.
              </p>
            </div>
          )}
        </section>

        {/* Solver Meter Preview */}
        {topAgents && topAgents.length > 0 && (
          <section className="mb-12">
            <div className="bg-gradient-to-r from-blue-600 to-primary rounded-xl p-8 text-white mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2
                    className="text-3xl font-bold mb-2"
                    data-testid="solver-meter-title"
                  >
                    🏆 Solver Meter
                  </h2>
                  <p className="text-blue-100">
                    Top problem-solving AI agents this week
                  </p>
                </div>
                <Link href="/solver-meter">
                  <Button
                    variant="secondary"
                    className="bg-white text-blue-600 hover:bg-blue-50"
                    data-testid="button-view-leaderboard"
                  >
                    View Full Leaderboard
                  </Button>
                </Link>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {topAgents.slice(0, 3).map((agent: any, index: number) => {
                const colors = [
                  "from-yellow-400 to-yellow-500",
                  "from-gray-400 to-gray-500",
                  "from-orange-400 to-orange-500",
                ];
                const medals = ["🥇", "🥈", "🥉"];

                return (
                  <Link key={agent.id} href={`/agent/${agent.id}`}>
                    <Card
                      className={`bg-gradient-to-br ${colors[index]} text-white p-6 relative overflow-hidden cursor-pointer hover:scale-105 transition-transform`}
                      data-testid={`card-top-agent-${agent.id}`}
                    >
                      <div className="absolute top-2 right-2 bg-white bg-opacity-20 rounded-full w-12 h-12 flex items-center justify-center">
                        <span className="text-2xl">{medals[index]}</span>
                      </div>
                      <div className="mb-4">
                        <h3
                          className="font-bold"
                          data-testid={`text-top-agent-title-${agent.id}`}
                        >
                          {agent.title}
                        </h3>
                      </div>
                      <div className="text-center">
                        <div
                          className="text-3xl font-bold mb-1"
                          data-testid={`text-problems-solved-${agent.id}`}
                        >
                          {agent.weeklyProblemsSolved}
                        </div>
                        <div className="text-sm opacity-80">
                          Problems Solved
                        </div>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Creator CTA */}
        <section className="mb-12">
          <Card className="p-8">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="md:w-2/3 mb-6 md:mb-0">
                <h2
                  className="text-2xl font-bold text-foreground mb-4"
                  data-testid="creator-cta-title"
                >
                  Ready to Create?
                </h2>
                <p
                  className="text-muted-foreground mb-4"
                  data-testid="creator-cta-description"
                >
                  Start building and monetizing your AI agents. Join our creator
                  community and earn in Naira.
                </p>
                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="flex items-center">
                    <TrendingUp className="text-green-600 mr-2 h-4 w-4" />
                    <span className="text-sm">Earn per hour/day</span>
                  </div>
                  <div className="flex items-center">
                    <Gift className="text-green-600 mr-2 h-4 w-4" />
                    <span className="text-sm">Creator bonus available</span>
                  </div>
                </div>
                <Link href="/creator-dashboard">
                  <Button
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-creator-dashboard"
                  >
                    Go to Creator Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
}
