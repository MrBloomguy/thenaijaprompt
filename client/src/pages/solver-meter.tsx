import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Trophy, TrendingUp, Star, Users, Zap, DollarSign, Clock, Target, Award, BarChart3, Activity, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function SolverMeter() {
  const { data: topAgents, isLoading } = useQuery({
    queryKey: ["/api/solver-meter", { limit: 50 }],
  });

  const medals = ['🥇', '🥈', '🥉'];

  // Calculate metrics
  const totalProblemsThisWeek = topAgents?.reduce((sum: number, agent: any) => sum + agent.weeklyProblemsSolved, 0) || 0;
  const totalProblemsAllTime = topAgents?.reduce((sum: number, agent: any) => sum + agent.problemsSolved, 0) || 0;
  const totalEarnings = topAgents?.reduce((sum: number, agent: any) => sum + parseFloat(agent.totalEarnings || '0'), 0) || 0;
  const avgResponseTime = topAgents?.length ? Math.round(topAgents.reduce((sum: number, agent: any) => sum + agent.responseTime, 0) / topAgents.length) : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header Skeleton */}
          <div className="mb-8">
            <Skeleton className="h-12 w-96 mb-4" />
            <Skeleton className="h-6 w-full max-w-2xl" />
          </div>

          {/* Stats Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <Skeleton className="h-4 w-20 mb-4" />
                  <Skeleton className="h-10 w-32 mb-2" />
                  <Skeleton className="h-4 w-24" />
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Chart Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <Skeleton className="h-6 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <Skeleton className="h-6 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
              <Trophy className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white" data-testid="solver-meter-title">
                Solver Meter
              </h1>
              <p className="text-slate-600 dark:text-slate-400 mt-1" data-testid="solver-meter-description">
                Real-time analytics and performance metrics for AI agents
              </p>
            </div>
          </div>
        </div>

        {topAgents && topAgents.length > 0 ? (
          <div className="space-y-6">
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Sales Card */}
              <Card className="border-0 bg-white dark:bg-slate-900 overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                      <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <Badge variant="outline" className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800">
                      <ArrowUpRight className="h-3 w-3 mr-1" />
                      +5.12%
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="text-3xl font-bold text-slate-900 dark:text-white" data-testid="stat-total-earnings">
                      ₦{totalEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Total Revenue</div>
                  </div>
                  <div className="mt-4 flex items-center text-xs text-slate-500 dark:text-slate-500">
                    <div className="flex-1">
                      <div className="text-slate-400 dark:text-slate-600 mb-1">Gross Sales</div>
                      <div className="font-semibold text-slate-700 dark:text-slate-300">
                        {totalProblemsAllTime.toLocaleString()}
                      </div>
                    </div>
                    <div className="flex-1 text-right">
                      <div className="text-slate-400 dark:text-slate-600 mb-1">Volume</div>
                      <div className="font-semibold text-slate-700 dark:text-slate-300">
                        {topAgents.length}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Problems Solved This Week */}
              <Card className="border-0 bg-white dark:bg-slate-900">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                      <Target className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <Badge variant="outline" className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800">
                      <ArrowUpRight className="h-3 w-3 mr-1" />
                      +12%
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="text-3xl font-bold text-slate-900 dark:text-white" data-testid="stat-weekly-total">
                      {totalProblemsThisWeek.toLocaleString()}
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Problems Solved</div>
                  </div>
                  <div className="mt-4">
                    <div className="text-xs text-slate-500 dark:text-slate-500 mb-2">This Week</div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2">
                      <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full" style={{ width: '70%' }}></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Active Agents */}
              <Card className="border-0 bg-white dark:bg-slate-900">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                      <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <Badge variant="outline" className="bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800">
                      <ArrowUpRight className="h-3 w-3 mr-1" />
                      +6%
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="text-3xl font-bold text-slate-900 dark:text-white" data-testid="stat-active-agents">
                      {topAgents.length}
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Active Agents</div>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {topAgents.slice(0, 4).map((agent: any, idx: number) => (
                        <Avatar key={idx} className="h-6 w-6 border-2 border-white dark:border-slate-900">
                          <AvatarImage src={agent.creator?.profileImageUrl} />
                          <AvatarFallback className="text-xs">{agent.title?.[0]}</AvatarFallback>
                        </Avatar>
                      ))}
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-500">and {topAgents.length - 4} more</span>
                  </div>
                </CardContent>
              </Card>

              {/* Average Response Time */}
              <Card className="border-0 bg-white dark:bg-slate-900">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                      <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    <Badge variant="outline" className="bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800">
                      <ArrowDownRight className="h-3 w-3 mr-1" />
                      -8%
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="text-3xl font-bold text-slate-900 dark:text-white" data-testid="stat-avg-response">
                      {avgResponseTime}<span className="text-lg text-slate-500 dark:text-slate-400">min</span>
                    </div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Avg Response Time</div>
                  </div>
                  <div className="mt-4 text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    <span>8% faster than last week</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts and Visualization */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Weekly Performance Chart */}
              <Card className="border-0 bg-white dark:bg-slate-900">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-slate-900 dark:text-white">Performance Overview</CardTitle>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Problems solved over time</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        Rate: <span className="font-bold ml-1">0.84%</span>
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        <ArrowUpRight className="h-3 w-3 mr-1" />
                        14%
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Simplified Bar Chart Visualization */}
                  <div className="h-64 flex items-end gap-1">
                    {Array.from({ length: 24 }).map((_, i) => {
                      const height = Math.random() * 100;
                      const isHighlight = i === 23;
                      return (
                        <div key={i} className="flex-1 flex flex-col justify-end">
                          <div
                            className={`w-full rounded-t-sm transition-all ${
                              isHighlight
                                ? 'bg-gradient-to-t from-blue-600 to-blue-400'
                                : 'bg-gradient-to-t from-slate-800 to-slate-700 dark:from-slate-700 dark:to-slate-600'
                            }`}
                            style={{ height: `${height}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between mt-4 text-xs text-slate-500 dark:text-slate-500">
                    <span>Jul 4</span>
                    <span>12</span>
                    <span>18</span>
                    <span>24</span>
                  </div>
                </CardContent>
              </Card>

              {/* Top Category Breakdown */}
              <Card className="border-0 bg-white dark:bg-slate-900">
                <CardHeader className="pb-4">
                  <CardTitle className="text-slate-900 dark:text-white">Category Split</CardTitle>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">By revenue</p>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center mb-4">
                    {/* Donut Chart Representation */}
                    <div className="relative w-32 h-32">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="20" className="dark:stroke-slate-800"/>
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#3b82f6" strokeWidth="20" strokeDasharray="180 251.2" className="dark:stroke-blue-500"/>
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#1f2937" strokeWidth="20" strokeDasharray="70 251.2" strokeDashoffset="-180" className="dark:stroke-slate-600"/>
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#9ca3af" strokeWidth="20" strokeDasharray="40 251.2" strokeDashoffset="-250" className="dark:stroke-slate-700"/>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-slate-900 dark:text-white">100%</div>
                          <div className="text-xs text-slate-600 dark:text-slate-400">Total</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span className="text-sm text-slate-700 dark:text-slate-300">Education</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900 dark:text-white">₦{(totalEarnings * 0.45).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                        <Badge variant="outline" className="text-xs mt-1">+9.2%</Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-slate-800 dark:bg-slate-600"></div>
                        <span className="text-sm text-slate-700 dark:text-slate-300">Business</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900 dark:text-white">₦{(totalEarnings * 0.35).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                        <Badge variant="outline" className="text-xs mt-1">-6%</Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-slate-400"></div>
                        <span className="text-sm text-slate-700 dark:text-slate-300">Other</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900 dark:text-white">₦{(totalEarnings * 0.20).toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                        <Badge variant="outline" className="text-xs mt-1">+12%</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Full Leaderboard Table */}
            <Card className="border-0 bg-white dark:bg-slate-900">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-slate-900 dark:text-white">Full Rankings</CardTitle>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">All agents sorted by performance</p>
                  </div>
                  <Tabs defaultValue="weekly">
                    <TabsList>
                      <TabsTrigger value="weekly">Weekly</TabsTrigger>
                      <TabsTrigger value="alltime">All-Time</TabsTrigger>
                      <TabsTrigger value="revenue">Revenue</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 dark:bg-slate-800 border-y border-slate-200 dark:border-slate-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">Rank</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">Agent</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">Category</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">Problems Solved</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">Revenue</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">Response Time</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-400 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {topAgents.slice(0, 10).map((agent: any, index: number) => (
                        <tr key={agent.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold text-slate-900 dark:text-white">
                              {index < 3 ? medals[index] : index + 1}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={agent.creator?.profileImageUrl} />
                                <AvatarFallback>{agent.title?.[0]}</AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-semibold text-slate-900 dark:text-white">{agent.title}</div>
                                <div className="text-sm text-slate-600 dark:text-slate-400">by {agent.creator?.firstName || 'Creator'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <Badge variant="outline">{agent.category}</Badge>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-900 dark:text-white">{agent.weeklyProblemsSolved.toLocaleString()}</div>
                            <div className="text-sm text-slate-600 dark:text-slate-400">{agent.problemsSolved.toLocaleString()} total</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-green-600 dark:text-green-400">
                              ₦{parseFloat(agent.totalEarnings || '0').toLocaleString()}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                              <Clock className="h-4 w-4" />
                              <span>{agent.responseTime}min</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <Link href={`/agent/${agent.id}`}>
                              <Button size="sm" variant="outline">View</Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* CTA Section */}
            <Card className="border-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
              <CardContent className="p-8 text-center">
                <Zap className="h-12 w-12 mx-auto mb-4" />
                <h3 className="text-2xl font-bold mb-2">Ready to Join the Leaderboard?</h3>
                <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
                  Create your own AI agent and start solving problems for users across Nigeria. Earn money while making a difference.
                </p>
                <Link href="/creator-dashboard">
                  <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50">
                    Create Your Agent
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="text-center py-16">
            <Trophy className="h-16 w-16 text-slate-400 dark:text-slate-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">No Data Available</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8">
              The leaderboard will be populated as agents start solving problems.
            </p>
            <Link href="/discover">
              <Button>Discover Agents</Button>
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}