import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  PlusCircle, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Star,
  Edit,
  Trash2,
  Eye,
  MoreHorizontal
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";


const categories = [
  "Personal", "Work", "Investment", "Game", "Writing", 
  "Education", "Health", "Business", "Entertainment", "Productivity"
];

const agentSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title must be under 100 characters"),
  description: z.string().min(1, "Description is required").max(500, "Description must be under 500 characters"),
  category: z.string().min(1, "Category is required"),
  pricePerHour: z.string().optional(),
  pricePerSession: z.string().optional(),
  coverImageUrl: z.string().optional(),
  agentLink: z.string().url("Please enter a valid agent URL").optional().or(z.literal("")),
  screenshot1Url: z.string().optional(),
  screenshot2Url: z.string().optional(),
  isPremium: z.boolean().default(false),
});

type AgentFormData = z.infer<typeof agentSchema>;

export default function CreatorDashboard() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<any>(null);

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

  const { data: creatorAgents, isLoading: agentsLoading } = useQuery({
    queryKey: ["/api/creator/agents"],
    enabled: isAuthenticated,
  });

  const { data: creatorStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/creator/stats"],
    enabled: isAuthenticated,
  });

  const isLoading = agentsLoading || statsLoading;

  const form = useForm<AgentFormData>({
    resolver: zodResolver(agentSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      pricePerHour: "",
      pricePerSession: "",
      coverImageUrl: "",
      agentLink: "",
      screenshot1Url: "",
      screenshot2Url: "",
      isPremium: false,
    },
  });

  const createAgentMutation = useMutation({
    mutationFn: async (data: AgentFormData) => {
      const payload = {
        ...data,
        pricePerHour: data.pricePerHour || undefined,
        pricePerSession: data.pricePerSession || undefined,
        imageUrl: data.coverImageUrl || undefined,
        agentUrl: data.agentLink || undefined,
        screenshots: [data.screenshot1Url, data.screenshot2Url].filter(Boolean),
      };
      await apiRequest("POST", "/api/agents", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/creator/agents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/creator/stats"] });
      setIsCreateModalOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Agent created successfully!",
      });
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
        description: "Failed to create agent",
        variant: "destructive",
      });
    },
  });

  const updateAgentMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: AgentFormData }) => {
      const payload = {
        ...data,
        pricePerHour: data.pricePerHour || undefined,
        pricePerSession: data.pricePerSession || undefined,
        imageUrl: data.coverImageUrl || undefined,
        agentUrl: data.agentLink || undefined,
        screenshots: [data.screenshot1Url, data.screenshot2Url].filter(Boolean),
      };
      await apiRequest("PUT", `/api/agents/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/creator/agents"] });
      setEditingAgent(null);
      form.reset();
      toast({
        title: "Success",
        description: "Agent updated successfully!",
      });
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
        description: "Failed to update agent",
        variant: "destructive",
      });
    },
  });

  const deleteAgentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/agents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/creator/agents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/creator/stats"] });
      toast({
        title: "Success",
        description: "Agent deleted successfully!",
      });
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
        description: "Failed to delete agent",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AgentFormData) => {
    if (!data.pricePerHour && !data.pricePerSession) {
      toast({
        title: "Error",
        description: "Please set either hourly or session pricing",
        variant: "destructive",
      });
      return;
    }

    if (editingAgent) {
      updateAgentMutation.mutate({ id: editingAgent.id, data });
    } else {
      createAgentMutation.mutate(data);
    }
  };

  const handleEdit = (agent: any) => {
    setEditingAgent(agent);
    form.reset({
      title: agent.title,
      description: agent.description,
      category: agent.category,
      pricePerHour: agent.pricePerHour?.toString() || "",
      pricePerSession: agent.pricePerSession?.toString() || "",
      coverImageUrl: agent.imageUrl || "",
      agentLink: agent.agentUrl || "",
      screenshot1Url: agent.screenshots?.[0] || "",
      screenshot2Url: agent.screenshots?.[1] || "",
      isPremium: agent.isPremium || false,
    });
    setIsCreateModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this agent?")) {
      deleteAgentMutation.mutate(id);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <Skeleton className="h-10 w-64 mb-2" />
              <Skeleton className="h-6 w-96" />
            </div>
            <Skeleton className="h-10 w-32" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
                <Skeleton className="h-10 w-24" />
              </Card>
            ))}
          </div>

          <Card className="mb-8">
            <div className="p-6">
              <Skeleton className="h-6 w-32 mb-6" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <Skeleton className="h-16 w-16 rounded-lg" />
                      <div className="flex-1">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    </div>
                    <Skeleton className="h-12 w-full mb-4" />
                    <div className="flex gap-2">
                      <Skeleton className="h-8 flex-1" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground" data-testid="dashboard-title">
              Creator Dashboard
            </h1>
            <p className="text-muted-foreground" data-testid="dashboard-description">
              Manage your AI agents and track your earnings
            </p>
          </div>
          <Dialog 
            open={isCreateModalOpen} 
            onOpenChange={(open) => {
              setIsCreateModalOpen(open);
              if (!open) {
                setEditingAgent(null);
                form.reset();
              }
            }}
          >
            <DialogTrigger asChild>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-create-agent">
                <PlusCircle className="h-4 w-4 mr-2" />
                Create Agent
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle data-testid="modal-title">
                  {editingAgent ? 'Edit Agent' : 'Create New Agent'}
                </DialogTitle>
                <DialogDescription>
                  {editingAgent 
                    ? 'Update your agent information, pricing, and media content.' 
                    : 'Fill in the details below to create your AI agent and start earning from the marketplace.'
                  }
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  {/* Basic Info Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Agent Title</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Nigerian Business Advisor" {...field} data-testid="input-title" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Category</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-category">
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories.map((category) => (
                                <SelectItem key={category} value={category} data-testid={`option-category-${category}`}>
                                  {category}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Description */}
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium">Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe what your agent does and how it helps users..."
                            rows={3}
                            {...field}
                            data-testid="textarea-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Media URLs Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="coverImageUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Cover Image</FormLabel>
                          <FormControl>
                            <div className="space-y-2">
                              <Input 
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      field.onChange(reader.result as string);
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                data-testid="input-cover-image"
                                className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                              />
                              {field.value && (
                                <div className="mt-2">
                                  <img 
                                    src={field.value} 
                                    alt="Cover preview" 
                                    className="w-32 h-20 object-cover rounded-md border"
                                  />
                                </div>
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="agentLink"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Agent Link (Website/App)</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="https://your-agent-website.com" 
                              {...field}
                              data-testid="input-agent-link"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Screenshots Row */}
                  <div className="space-y-2">
                    <FormLabel className="text-sm font-medium">Agent Screenshots (Website/Mobile)</FormLabel>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="screenshot1Url"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <div className="space-y-2">
                                <Input 
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onloadend = () => {
                                        field.onChange(reader.result as string);
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                  data-testid="input-screenshot1"
                                  className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                                />
                                {field.value && (
                                  <div className="mt-2">
                                    <img 
                                      src={field.value} 
                                      alt="Screenshot 1 preview" 
                                      className="w-32 h-20 object-cover rounded-md border"
                                    />
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="screenshot2Url"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <div className="space-y-2">
                                <Input 
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onloadend = () => {
                                        field.onChange(reader.result as string);
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                  data-testid="input-screenshot2"
                                  className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                                />
                                {field.value && (
                                  <div className="mt-2">
                                    <img 
                                      src={field.value} 
                                      alt="Screenshot 2 preview" 
                                      className="w-32 h-20 object-cover rounded-md border"
                                    />
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* Pricing and Premium Row */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <FormField
                      control={form.control}
                      name="pricePerHour"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Price per Hour (₦)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="500" 
                              {...field}
                              data-testid="input-price-hour"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="pricePerSession"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Price per Session (₦)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="1000" 
                              {...field}
                              data-testid="input-price-session"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="isPremium"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 space-y-0">
                          <div className="space-y-0.5">
                            <FormLabel className="text-sm font-medium">Premium</FormLabel>
                            <div className="text-xs text-muted-foreground">
                              Enhanced features
                            </div>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-premium"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end space-x-3 pt-4 border-t">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsCreateModalOpen(false)}
                      data-testid="button-cancel"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createAgentMutation.isPending || updateAgentMutation.isPending}
                      data-testid="button-save-agent"
                    >
                      {editingAgent ? 'Update Agent' : 'Create Agent'}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-agents">
                {statsLoading ? "-" : creatorStats?.totalAgents || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-earnings">
                {statsLoading ? "-" : `₦${creatorStats?.totalEarnings || '0.00'}`}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Problems Solved</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-problems-solved">
                {statsLoading ? "-" : creatorStats?.totalProblemsSolved || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-avg-rating">
                4.8
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Agents List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Agents</CardTitle>
          </CardHeader>
          <CardContent>
            {agentsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" data-testid={`skeleton-agent-${i}`} />
                ))}
              </div>
            ) : creatorAgents && creatorAgents.length > 0 ? (
              <div className="space-y-4">
                {creatorAgents.map((agent: any) => (
                  <div 
                    key={agent.id} 
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                    data-testid={`agent-row-${agent.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-foreground" data-testid={`agent-title-${agent.id}`}>
                          {agent.title}
                        </h3>
                        <Badge variant="outline" data-testid={`agent-category-${agent.id}`}>
                          {agent.category}
                        </Badge>
                        <Badge 
                          variant={agent.isActive ? "default" : "secondary"}
                          className={agent.isActive ? "bg-green-100 text-green-800 border-green-200" : ""}
                          data-testid={`agent-status-${agent.id}`}
                        >
                          {agent.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        {agent.isFeatured && (
                          <Badge className="bg-yellow-500 text-white" data-testid={`agent-featured-${agent.id}`}>
                            Featured
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-1" data-testid={`agent-description-${agent.id}`}>
                        {agent.description}
                      </p>
                      <div className="flex items-center space-x-4 mt-2 text-sm">
                        <span data-testid={`agent-price-${agent.id}`}>
                          ₦{agent.pricePerHour || agent.pricePerSession}
                          {agent.pricePerHour ? '/hr' : '/session'}
                        </span>
                        <span className="text-muted-foreground" data-testid={`agent-problems-${agent.id}`}>
                          {agent.weeklyProblemsSolved} problems solved this week
                        </span>
                        <span className="text-muted-foreground" data-testid={`agent-earnings-${agent.id}`}>
                          ₦{agent.totalEarnings} earned
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.open(`/agent/${agent.id}`, '_blank')}
                        data-testid={`button-view-${agent.id}`}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm" data-testid={`button-menu-${agent.id}`}>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(agent)} data-testid={`menu-edit-${agent.id}`}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDelete(agent.id)}
                            className="text-destructive"
                            data-testid={`menu-delete-${agent.id}`}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12" data-testid="no-agents">
                <PlusCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No agents yet</h3>
                <p className="text-muted-foreground mb-6">
                  Create your first AI agent to start earning money and helping users.
                </p>
                <Button 
                  onClick={() => setIsCreateModalOpen(true)}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-create-first-agent"
                >
                  Create Your First Agent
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