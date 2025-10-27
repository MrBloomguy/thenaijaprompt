
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  Medal, 
  TrendingUp, 
  Star, 
  Users, 
  Target,
  Calendar,
  Award
} from "lucide-react";

const medalColors = {
  1: "text-yellow-500",
  2: "text-gray-400", 
  3: "text-amber-600"
};

export default function Leaderboard() {
  const { user, isAuthenticated } = useAuth();

  const { data: leaderboards, isLoading } = useQuery({
    queryKey: ["/api/leaderboards"],
    enabled: isAuthenticated,
  });

  const { data: competitions, isLoading: competitionsLoading } = useQuery({
    queryKey: ["/api/competitions"],
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Please sign in to view leaderboards</h1>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Leaderboards & Competitions</h1>
          <p className="text-muted-foreground">
            See top performing agents and creators, join competitions to earn rewards
          </p>
        </div>

        <Tabs defaultValue="agents" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="agents">Top Agents</TabsTrigger>
            <TabsTrigger value="creators">Top Creators</TabsTrigger>
            <TabsTrigger value="competitions">Competitions</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
          </TabsList>

          <TabsContent value="agents" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Most Problems Solved</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1,247</div>
                  <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Highest Rated</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">4.9⭐</div>
                  <p className="text-xs text-muted-foreground">Average rating</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Most Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₦45,230</div>
                  <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Top Agents by Problems Solved</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leaderboards?.topAgents?.slice(0, 10).map((agent: any, index: number) => (
                    <div key={agent.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-8 h-8">
                          {index < 3 ? (
                            <Medal className={`h-5 w-5 ${medalColors[index + 1 as keyof typeof medalColors]}`} />
                          ) : (
                            <span className="font-bold text-muted-foreground">#{index + 1}</span>
                          )}
                        </div>
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={agent.imageUrl} />
                          <AvatarFallback>{agent.title?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{agent.title}</p>
                          <p className="text-sm text-muted-foreground">{agent.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{agent.problemsSolved} problems</p>
                        <p className="text-sm text-muted-foreground">₦{agent.totalEarnings}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="creators" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Creators</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leaderboards?.topCreators?.slice(0, 10).map((creator: any, index: number) => (
                    <div key={creator.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-8 h-8">
                          {index < 3 ? (
                            <Medal className={`h-5 w-5 ${medalColors[index + 1 as keyof typeof medalColors]}`} />
                          ) : (
                            <span className="font-bold text-muted-foreground">#{index + 1}</span>
                          )}
                        </div>
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={creator.profileImageUrl} />
                          <AvatarFallback>{creator.displayName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{creator.displayName}</p>
                          <p className="text-sm text-muted-foreground">{creator.agentsCount} agents</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">₦{creator.totalEarnings}</p>
                        <p className="text-sm text-muted-foreground">{creator.totalSessions} sessions</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="competitions" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {competitions?.active?.map((competition: any) => (
                <Card key={competition.id} className="border-2 border-primary">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Trophy className="h-5 w-5" />
                        {competition.title}
                      </CardTitle>
                      <Badge variant="default">Active</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{competition.description}</p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{competition.progress}%</span>
                      </div>
                      <Progress value={competition.progress} />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Prize Pool</p>
                        <p className="text-lg font-bold text-primary">₦{competition.prizePool}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">Ends in</p>
                        <p className="text-sm text-muted-foreground">{competition.daysLeft} days</p>
                      </div>
                    </div>

                    <Button className="w-full">
                      Join Competition
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Past Competitions */}
            <Card>
              <CardHeader>
                <CardTitle>Past Competitions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {competitions?.past?.map((competition: any) => (
                    <div key={competition.id} className="flex items-center justify-between p-4 border rounded-lg opacity-75">
                      <div>
                        <p className="font-medium">{competition.title}</p>
                        <p className="text-sm text-muted-foreground">Winner: {competition.winner}</p>
                      </div>
                      <Badge variant="secondary">Ended</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {leaderboards?.achievements?.map((achievement: any) => (
                <Card key={achievement.id} className={achievement.unlocked ? "border-primary" : "opacity-75"}>
                  <CardContent className="p-6 text-center">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                      achievement.unlocked ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}>
                      <Award className="h-8 w-8" />
                    </div>
                    <h3 className="font-semibold mb-2">{achievement.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{achievement.description}</p>
                    {achievement.unlocked ? (
                      <Badge variant="default">Unlocked</Badge>
                    ) : (
                      <div>
                        <Progress value={achievement.progress} className="mb-2" />
                        <p className="text-xs text-muted-foreground">
                          {achievement.progress}% Complete
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}
