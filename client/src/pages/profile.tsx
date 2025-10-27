import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";
import {
  User,
  Wallet,
  Bell,
  Settings,
  Bot,
  Star,
  Clock,
  TrendingUp,
  MessageCircle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton"; // Import Skeleton component

export default function Profile() {
  const { user, isAuthenticated } = useAuth();

  const { data: userStats, isLoading: isLoadingUserStats } = useQuery({
    queryKey: ["/api/user/stats"],
    enabled: isAuthenticated,
  });

  const { data: recentActivity, isLoading: isLoadingRecentActivity } = useQuery(
    {
      queryKey: ["/api/user/recent-activity"],
      enabled: isAuthenticated,
    },
  );

  const { data: creatorAgents, isLoading: isLoadingCreatorAgents } = useQuery({
    queryKey: ["/api/creator/agents"],
    enabled: isAuthenticated,
  });

  const { data: creatorStats, isLoading: isLoadingCreatorStats } = useQuery({
    queryKey: ["/api/creator/stats"],
    enabled: isAuthenticated,
  });

  // Determine if user is a seller (has created agents) or buyer
  const isSeller = creatorAgents && creatorAgents.length > 0;
  const userType = isSeller ? "Seller" : "Buyer";

  const isLoading =
    isLoadingUserStats ||
    isLoadingRecentActivity ||
    isLoadingCreatorAgents ||
    isLoadingCreatorStats;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">
            Please sign in to view your profile
          </h1>
          <p className="text-muted-foreground mb-6">
            You need to be signed in to access your dashboard.
          </p>
        </main>
        <Footer />
      </div>
    );
  }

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
                <div className="flex items-start gap-6 mb-6">
                  <Skeleton className="h-24 w-24 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-8 w-48 mb-2" />
                    <Skeleton className="h-5 w-64 mb-4" />
                    <Skeleton className="h-10 w-32" />
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <Skeleton className="h-6 w-48 mb-6" />
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="mb-4">
                    <Skeleton className="h-4 w-32 mb-2" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ))}
                <Skeleton className="h-10 w-32 mt-6" />
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="p-6">
                <Skeleton className="h-6 w-32 mb-4" />
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex justify-between mb-3">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-24" />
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-6 mb-6">
            <Avatar className="h-20 w-20">
              <AvatarImage
                src={user?.profileImageUrl}
                alt={user?.firstName || "User"}
              />
              <AvatarFallback className="text-2xl">
                {user?.firstName?.[0] || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1
                className="text-3xl font-bold text-foreground mb-2"
                data-testid="profile-name"
              >
                {user?.firstName} {user?.lastName}
              </h1>
              <p
                className="text-muted-foreground mb-2"
                data-testid="profile-email"
              >
                {user?.email}
              </p>
              <div className="flex items-center space-x-4">
                <Badge
                  variant="secondary"
                  className="bg-yellow-100 text-yellow-800"
                >
                  <Star className="h-3 w-3 mr-1" />
                  {user?.points || 0} Points
                </Badge>
                <Badge
                  variant="secondary"
                  className="bg-green-100 text-green-800"
                >
                  <Wallet className="h-3 w-3 mr-1" />₦{user?.balance || "0.00"}
                </Badge>
                <Badge
                  variant={isSeller ? "default" : "secondary"}
                  className={
                    isSeller
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-800"
                  }
                >
                  {userType}
                </Badge>
                <Badge variant="outline">
                  Member since{" "}
                  {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
                </Badge>
              </div>
            </div>
            <div className="flex space-x-2">
              <Link href="/settings">
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {isSeller ? (
            // Seller Stats
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Agents
                  </CardTitle>
                  <Bot className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div
                    className="text-2xl font-bold"
                    data-testid="stat-total-agents"
                  >
                    {creatorStats?.totalAgents || 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Earnings
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div
                    className="text-2xl font-bold text-green-600"
                    data-testid="stat-total-earnings"
                  >
                    ₦{creatorStats?.totalEarnings || "0.00"}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Problems Solved
                  </CardTitle>
                  <Star className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div
                    className="text-2xl font-bold"
                    data-testid="stat-problems-solved"
                  >
                    {creatorStats?.totalProblemsSolved || 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Active Clients
                  </CardTitle>
                  <MessageCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div
                    className="text-2xl font-bold"
                    data-testid="stat-active-clients"
                  >
                    {creatorStats?.activeClients || 0}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            // Buyer Stats
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Active Sessions
                  </CardTitle>
                  <Bot className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div
                    className="text-2xl font-bold"
                    data-testid="stat-active-sessions"
                  >
                    {userStats?.activeSessions || 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Spent
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div
                    className="text-2xl font-bold"
                    data-testid="stat-total-spent"
                  >
                    ₦{userStats?.totalSpent || "0.00"}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Agents Used
                  </CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div
                    className="text-2xl font-bold"
                    data-testid="stat-agents-used"
                  >
                    {userStats?.agentsUsed || 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Messages Sent
                  </CardTitle>
                  <MessageCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div
                    className="text-2xl font-bold"
                    data-testid="stat-messages-sent"
                  >
                    {userStats?.messagesSent || 0}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {isSeller ? (
            // Seller Actions
            <>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <Link href="/creator-dashboard">
                  <CardContent className="p-6 text-center">
                    <Settings className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="font-semibold text-foreground mb-2">
                      Manage Agents
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Create and edit your AI agents
                    </p>
                  </CardContent>
                </Link>
              </Card>

              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <Link href="/wallet">
                  <CardContent className="p-6 text-center">
                    <Wallet className="h-12 w-12 text-green-600 mx-auto mb-4" />
                    <h3 className="font-semibold text-foreground mb-2">
                      Earnings & Wallet
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Track earnings and manage funds
                    </p>
                  </CardContent>
                </Link>
              </Card>

              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <Link href="/discover">
                  <CardContent className="p-6 text-center">
                    <Bot className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="font-semibold text-foreground mb-2">
                      Browse Marketplace
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Explore other agents for inspiration
                    </p>
                  </CardContent>
                </Link>
              </Card>
            </>
          ) : (
            // Buyer Actions
            <>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <Link href="/discover">
                  <CardContent className="p-6 text-center">
                    <Bot className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="font-semibold text-foreground mb-2">
                      Discover Agents
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Find AI agents for every need
                    </p>
                  </CardContent>
                </Link>
              </Card>

              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <Link href="/creator-dashboard">
                  <CardContent className="p-6 text-center">
                    <Settings className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="font-semibold text-foreground mb-2">
                      Become a Creator
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Start building and selling AI agents
                    </p>
                  </CardContent>
                </Link>
              </Card>

              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <Link href="/wallet">
                  <CardContent className="p-6 text-center">
                    <Wallet className="h-12 w-12 text-primary mx-auto mb-4" />
                    <h3 className="font-semibold text-foreground mb-2">
                      Manage Wallet
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Add funds and view transactions
                    </p>
                  </CardContent>
                </Link>
              </Card>
            </>
          )}
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentActivity && recentActivity.length > 0 ? (
                <div className="space-y-4">
                  {recentActivity
                    .slice(0, 5)
                    .map((activity: any, index: number) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-muted rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          <div>
                            <p className="font-medium">
                              {activity.description}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(
                                activity.createdAt,
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline">{activity.type}</Badge>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recent activity</p>
                  <p className="text-sm">
                    {isSeller
                      ? "Start managing your agents to see activity"
                      : "Start using agents to see your activity here"}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {isSeller && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bot className="h-5 w-5 mr-2" />
                  Your Agents Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                {creatorAgents && creatorAgents.length > 0 ? (
                  <div className="space-y-4">
                    {creatorAgents.slice(0, 3).map((agent: any) => (
                      <div
                        key={agent.id}
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-primary to-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-sm">
                              {agent.title.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-sm">{agent.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {agent.problemsSolved} problems solved
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-green-600">
                            ₦{agent.totalEarnings || "0.00"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            earned
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No agents created yet</p>
                    <p className="text-sm">
                      Create your first agent to start earning
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
