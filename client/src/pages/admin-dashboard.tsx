
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, 
  Bot, 
  DollarSign, 
  CheckCircle,
  Trash2,
  Ban,
  Pin,
  Bell,
  Gift,
  UserPlus,
  Shield,
  Activity
} from "lucide-react";
import { useLocation } from "wouter";

export default function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [pointsAmount, setPointsAmount] = useState("");
  const [pointsReason, setPointsReason] = useState("");
  const [newAdminUserId, setNewAdminUserId] = useState("");
  const [pinPosition, setPinPosition] = useState(1);
  
  // Agent form state
  const [agentTitle, setAgentTitle] = useState("");
  const [agentDescription, setAgentDescription] = useState("");
  const [agentCategory, setAgentCategory] = useState("");
  const [agentPricePerHour, setAgentPricePerHour] = useState("");
  const [agentImageUrl, setAgentImageUrl] = useState("");

  // Check for admin token in localStorage
  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (!adminToken) {
      setLocation('/admin-login');
    } else {
      setIsAdminAuthenticated(true);
    }
  }, [setLocation]);

  // Fetch data with admin token
  const fetchWithAdminToken = async (endpoint: string) => {
    const adminToken = localStorage.getItem('adminToken');
    const response = await fetch(endpoint, {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminData');
        setLocation('/admin-login');
        throw new Error('Session expired');
      }
      throw new Error('Failed to fetch');
    }
    return response.json();
  };

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    queryFn: () => fetchWithAdminToken("/api/admin/stats"),
    enabled: isAdminAuthenticated,
  });

  const { data: users } = useQuery({
    queryKey: ["/api/admin/users"],
    queryFn: () => fetchWithAdminToken("/api/admin/users"),
    enabled: isAdminAuthenticated,
  });

  const { data: agents } = useQuery({
    queryKey: ["/api/admin/agents"],
    queryFn: () => fetchWithAdminToken("/api/admin/agents"),
    enabled: isAdminAuthenticated,
  });

  const { data: earnings } = useQuery({
    queryKey: ["/api/admin/earnings"],
    queryFn: () => fetchWithAdminToken("/api/admin/earnings"),
    enabled: isAdminAuthenticated,
  });

  const { data: problems } = useQuery({
    queryKey: ["/api/admin/problems"],
    queryFn: () => fetchWithAdminToken("/api/admin/problems"),
    enabled: isAdminAuthenticated,
  });

  const { data: admins } = useQuery({
    queryKey: ["/api/admin/admins"],
    queryFn: () => fetchWithAdminToken("/api/admin/admins"),
    enabled: isAdminAuthenticated,
  });

  const { data: pinnedAgents } = useQuery({
    queryKey: ["/api/admin/pinned-agents"],
    queryFn: () => fetchWithAdminToken("/api/admin/pinned-agents"),
    enabled: isAdminAuthenticated,
  });

  const { data: logs } = useQuery({
    queryKey: ["/api/admin/logs"],
    queryFn: () => fetchWithAdminToken("/api/admin/logs"),
    enabled: isAdminAuthenticated,
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const adminToken = localStorage.getItem('adminToken');
      await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User deleted successfully" });
    },
  });

  const delistAgentMutation = useMutation({
    mutationFn: async (agentId: string) => {
      const adminToken = localStorage.getItem('adminToken');
      await fetch(`/api/admin/agents/${agentId}/delist`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      toast({ title: "Agent delisted successfully" });
    },
  });

  const listAgentMutation = useMutation({
    mutationFn: async (agentId: string) => {
      const adminToken = localStorage.getItem('adminToken');
      await fetch(`/api/admin/agents/${agentId}/list`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      toast({ title: "Agent listed successfully" });
    },
  });

  const deleteAgentMutation = useMutation({
    mutationFn: async (agentId: string) => {
      const adminToken = localStorage.getItem('adminToken');
      await fetch(`/api/admin/agents/${agentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      toast({ title: "Agent deleted successfully" });
    },
  });

  const awardPointsMutation = useMutation({
    mutationFn: async ({ userId, points, reason }: { userId: string; points: string; reason: string }) => {
      const adminToken = localStorage.getItem('adminToken');
      await fetch(`/api/admin/users/${userId}/points`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ points, reason }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      setPointsAmount("");
      setPointsReason("");
      setSelectedUser(null);
      toast({ title: "Points awarded successfully" });
    },
  });

  const broadcastMutation = useMutation({
    mutationFn: async (data: { title: string; message: string }) => {
      const adminToken = localStorage.getItem('adminToken');
      await fetch("/api/admin/notifications/broadcast", {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      setBroadcastTitle("");
      setBroadcastMessage("");
      toast({ title: "Notification broadcast successfully" });
    },
  });

  const pinAgentMutation = useMutation({
    mutationFn: async ({ agentId, position }: { agentId: string; position: number }) => {
      const adminToken = localStorage.getItem('adminToken');
      await fetch(`/api/admin/agents/${agentId}/pin`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ position }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pinned-agents"] });
      setSelectedAgent(null);
      toast({ title: "Agent pinned successfully" });
    },
  });

  const unpinAgentMutation = useMutation({
    mutationFn: async (agentId: string) => {
      const adminToken = localStorage.getItem('adminToken');
      await fetch(`/api/admin/agents/${agentId}/pin`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pinned-agents"] });
      toast({ title: "Agent unpinned successfully" });
    },
  });

  const addAdminMutation = useMutation({
    mutationFn: async (userId: string) => {
      const adminToken = localStorage.getItem('adminToken');
      await fetch("/api/admin/admins", {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/admins"] });
      setNewAdminUserId("");
      toast({ title: "Admin added successfully" });
    },
  });

  const createAgentMutation = useMutation({
    mutationFn: async (agentData: any) => {
      const adminToken = localStorage.getItem('adminToken');
      const response = await fetch("/api/agents", {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(agentData),
      });
      if (!response.ok) throw new Error('Failed to create agent');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/agents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/agents"] });
      setAgentTitle("");
      setAgentDescription("");
      setAgentCategory("");
      setAgentPricePerHour("");
      setAgentImageUrl("");
      toast({ title: "Agent created successfully" });
    },
    onError: () => {
      toast({ 
        title: "Error", 
        description: "Failed to create agent",
        variant: "destructive"
      });
    },
  });

  if (!isAdminAuthenticated) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users, agents, and platform settings</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
              <Bot className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalAgents || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₦{stats?.totalRevenue || '0.00'}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Problems Solved</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalProblemsSolved || 0}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="agents">Agents</TabsTrigger>
            <TabsTrigger value="add-agent">Add Agent</TabsTrigger>
            <TabsTrigger value="earnings">Earnings</TabsTrigger>
            <TabsTrigger value="problems">Problems</TabsTrigger>
            <TabsTrigger value="pinned">Pinned Agents</TabsTrigger>
            <TabsTrigger value="admins">Admins</TabsTrigger>
            <TabsTrigger value="actions">Actions</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users?.map((u: any) => (
                    <div key={u.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{u.firstName} {u.lastName}</p>
                        <p className="text-sm text-muted-foreground">{u.email}</p>
                        <p className="text-xs text-muted-foreground">Balance: ₦{u.balance}</p>
                      </div>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline" onClick={() => setSelectedUser(u)}>
                              <Gift className="h-4 w-4 mr-1" />
                              Points
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Award Points to {u.firstName}</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label>Amount (₦)</Label>
                                <Input
                                  type="number"
                                  value={pointsAmount}
                                  onChange={(e) => setPointsAmount(e.target.value)}
                                  placeholder="1000"
                                />
                              </div>
                              <div>
                                <Label>Reason</Label>
                                <Input
                                  value={pointsReason}
                                  onChange={(e) => setPointsReason(e.target.value)}
                                  placeholder="Reward for..."
                                />
                              </div>
                              <Button
                                onClick={() => awardPointsMutation.mutate({
                                  userId: u.id,
                                  points: pointsAmount,
                                  reason: pointsReason
                                })}
                              >
                                Award Points
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            if (confirm(`Delete user ${u.email}?`)) {
                              deleteUserMutation.mutate(u.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Add Agent Tab */}
          <TabsContent value="add-agent">
            <Card>
              <CardHeader>
                <CardTitle>Add New Agent</CardTitle>
                <CardDescription>Create a new AI agent for the marketplace</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="agent-title">Agent Title</Label>
                    <Input
                      id="agent-title"
                      placeholder="Enter agent title"
                      value={agentTitle}
                      onChange={(e) => setAgentTitle(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="agent-description">Description</Label>
                    <Textarea
                      id="agent-description"
                      placeholder="Describe what this agent does..."
                      rows={4}
                      value={agentDescription}
                      onChange={(e) => setAgentDescription(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="agent-category">Category</Label>
                    <Select value={agentCategory} onValueChange={setAgentCategory}>
                      <SelectTrigger id="agent-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Personal">Personal</SelectItem>
                        <SelectItem value="Work">Work</SelectItem>
                        <SelectItem value="Investment">Investment</SelectItem>
                        <SelectItem value="Game">Game</SelectItem>
                        <SelectItem value="Writing">Writing</SelectItem>
                        <SelectItem value="Education">Education</SelectItem>
                        <SelectItem value="Health">Health</SelectItem>
                        <SelectItem value="Business">Business</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="agent-price">Price per Hour (₦)</Label>
                    <Input
                      id="agent-price"
                      type="number"
                      placeholder="1000"
                      value={agentPricePerHour}
                      onChange={(e) => setAgentPricePerHour(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="agent-image">Image URL (optional)</Label>
                    <Input
                      id="agent-image"
                      placeholder="/uploads/agents/image.jpg"
                      value={agentImageUrl}
                      onChange={(e) => setAgentImageUrl(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Upload image to /public/uploads/agents/ first, then enter the path
                    </p>
                  </div>

                  <Button
                    onClick={() => {
                      if (!agentTitle || !agentDescription || !agentCategory || !agentPricePerHour) {
                        toast({
                          title: "Missing fields",
                          description: "Please fill in all required fields",
                          variant: "destructive"
                        });
                        return;
                      }
                      createAgentMutation.mutate({
                        title: agentTitle,
                        description: agentDescription,
                        category: agentCategory,
                        pricePerHour: agentPricePerHour,
                        imageUrl: agentImageUrl || undefined,
                        isActive: true,
                        isFeatured: false,
                      });
                    }}
                    disabled={createAgentMutation.isPending}
                    className="w-full"
                  >
                    {createAgentMutation.isPending ? "Creating..." : "Create Agent"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Agents Tab */}
          <TabsContent value="agents">
            <Card>
              <CardHeader>
                <CardTitle>Agent Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {agents?.map((agent: any) => (
                    <div key={agent.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{agent.title}</p>
                        <p className="text-sm text-muted-foreground">{agent.category}</p>
                        <Badge variant={agent.isActive ? "default" : "secondary"}>
                          {agent.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        {agent.isActive ? (
                          <Button size="sm" variant="outline" onClick={() => delistAgentMutation.mutate(agent.id)}>
                            <Ban className="h-4 w-4 mr-1" />
                            Delist
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => listAgentMutation.mutate(agent.id)}>
                            List
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            if (confirm(`Delete agent ${agent.title}?`)) {
                              deleteAgentMutation.mutate(agent.id);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Earnings Tab */}
          <TabsContent value="earnings">
            <Card>
              <CardHeader>
                <CardTitle>Creator Earnings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {earnings?.map((e: any) => (
                    <div key={e.userId} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{e.name}</p>
                        <p className="text-sm text-muted-foreground">{e.email}</p>
                        <p className="text-xs text-muted-foreground">{e.totalAgents} agents</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">₦{e.totalEarnings}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Problems Tab */}
          <TabsContent value="problems">
            <Card>
              <CardHeader>
                <CardTitle>Solved Problems</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {problems?.slice(0, 50).map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{p.agentTitle}</p>
                        <p className="text-sm text-muted-foreground">User: {p.userName}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant={p.problemSolved ? "default" : "secondary"}>
                          {p.problemSolved ? 'Solved' : 'Pending'}
                        </Badge>
                        <p className="text-sm">₦{p.cost}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pinned Agents Tab */}
          <TabsContent value="pinned">
            <Card>
              <CardHeader>
                <CardTitle>Pinned Agents (Front Page)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mb-6">
                  {pinnedAgents?.map((p: any) => (
                    <div key={p.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <Badge>Position {p.position}</Badge>
                        <div>
                          <p className="font-medium">{p.agent?.title}</p>
                          <p className="text-sm text-muted-foreground">{p.agent?.category}</p>
                        </div>
                      </div>
                      <Button size="sm" variant="destructive" onClick={() => unpinAgentMutation.mutate(p.agent.id)}>
                        Unpin
                      </Button>
                    </div>
                  ))}
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <Pin className="h-4 w-4 mr-2" />
                      Pin New Agent
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Pin Agent to Front Page</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Select Agent</Label>
                        <Select onValueChange={(id) => setSelectedAgent(agents?.find((a: any) => a.id === id))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose agent" />
                          </SelectTrigger>
                          <SelectContent>
                            {agents?.map((agent: any) => (
                              <SelectItem key={agent.id} value={agent.id}>
                                {agent.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Position (1-5)</Label>
                        <Input
                          type="number"
                          min="1"
                          max="5"
                          value={pinPosition}
                          onChange={(e) => setPinPosition(parseInt(e.target.value))}
                        />
                      </div>
                      <Button
                        onClick={() => selectedAgent && pinAgentMutation.mutate({
                          agentId: selectedAgent.id,
                          position: pinPosition
                        })}
                        disabled={!selectedAgent}
                      >
                        Pin Agent
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Admins Tab */}
          <TabsContent value="admins">
            <Card>
              <CardHeader>
                <CardTitle>Admin Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mb-6">
                  {admins?.map((a: any) => (
                    <div key={a.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{a.user?.firstName} {a.user?.lastName}</p>
                        <p className="text-sm text-muted-foreground">{a.user?.email}</p>
                        <Badge>{a.role}</Badge>
                      </div>
                    </div>
                  ))}
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Add Admin
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Admin</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>User ID</Label>
                        <Input
                          value={newAdminUserId}
                          onChange={(e) => setNewAdminUserId(e.target.value)}
                          placeholder="Enter user ID"
                        />
                      </div>
                      <Button onClick={() => addAdminMutation.mutate(newAdminUserId)}>
                        Add as Admin
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Actions Tab */}
          <TabsContent value="actions">
            <Card>
              <CardHeader>
                <CardTitle>Admin Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-4">Quick Test Notification</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Send a test notification to all users to verify the notification system is working
                  </p>
                  <Button
                    onClick={() => broadcastMutation.mutate({ 
                      title: '🔔 Test Notification', 
                      message: 'This is a test notification from the admin. If you can see this, notifications are working correctly!' 
                    })}
                    variant="outline"
                    data-testid="button-test-notification"
                  >
                    <Bell className="h-4 w-4 mr-2" />
                    Send Test Notification
                  </Button>
                </div>

                <div className="border-t pt-6">
                  <h3 className="font-semibold mb-4">Broadcast Custom Notification</h3>
                  <div className="space-y-4">
                    <div>
                      <Label>Title</Label>
                      <Input
                        value={broadcastTitle}
                        onChange={(e) => setBroadcastTitle(e.target.value)}
                        placeholder="Notification title"
                        data-testid="input-broadcast-title"
                      />
                    </div>
                    <div>
                      <Label>Message</Label>
                      <Textarea
                        value={broadcastMessage}
                        onChange={(e) => setBroadcastMessage(e.target.value)}
                        placeholder="Notification message"
                        rows={4}
                        data-testid="input-broadcast-message"
                      />
                    </div>
                    <Button
                      onClick={() => broadcastMutation.mutate({ title: broadcastTitle, message: broadcastMessage })}
                      disabled={!broadcastTitle || !broadcastMessage}
                      data-testid="button-broadcast-notification"
                    >
                      <Bell className="h-4 w-4 mr-2" />
                      Send to All Users
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs">
            <Card>
              <CardHeader>
                <CardTitle>Admin Activity Logs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {logs?.map((log: any) => (
                    <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{log.action.replace(/_/g, ' ').toUpperCase()}</p>
                        <p className="text-sm text-muted-foreground">
                          By: {log.admin?.user?.firstName} {log.admin?.user?.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <Badge variant="outline">{log.targetType}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}
