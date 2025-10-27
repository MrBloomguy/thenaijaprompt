import { useEffect, useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Heart,
  Bookmark,
  Share2,
  Star,
  ThumbsUp,
  Users,
  Clock,
  DollarSign,
  MessageSquare,
  Play,
  Send,
  Flag
} from "lucide-react";

export default function AgentDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState("5");
  const [requestMessage, setRequestMessage] = useState("");
  const [commentText, setCommentText] = useState("");
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editCommentText, setEditCommentText] = useState("");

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
    queryKey: ["/api/agents", id],
    enabled: !!id,
  });

  const { data: interactions } = useQuery({
    queryKey: ["/api/agents", id, "interactions"],
    enabled: !!id,
  });

  const { data: rating } = useQuery({
    queryKey: ["/api/agents", id, "rating"],
    enabled: !!id,
  });

  const { data: reviews } = useQuery({
    queryKey: ["/api/agents", id, "reviews"],
    enabled: !!id,
  });

  const { data: upvotes } = useQuery({
    queryKey: [`/api/agents/${id}/upvotes`],
    enabled: !!id,
  });

  const { data: userUpvoted, refetch: refetchUpvoted } = useQuery({
    queryKey: [`/api/agents/${id}/upvoted`],
    queryFn: async () => {
      const response = await fetch(`/api/agents/${id}/upvoted`, {
        credentials: 'include',
      });
      if (!response.ok) return false;
      const data = await response.json();
      return data.upvoted;
    },
    enabled: !!id && isAuthenticated,
  });

  const { data: comments, refetch: refetchComments } = useQuery({
    queryKey: ["/api/agents", id, "comments"],
    enabled: !!id,
  });

  const interactionMutation = useMutation({
    mutationFn: async (type: 'like' | 'bookmark' | 'follow') => {
      await apiRequest("POST", `/api/agents/${id}/interact`, { type });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/agents", id, "interactions"] });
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
        description: "Failed to update interaction",
        variant: "destructive",
      });
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ rating, review }: { rating: number; review: string }) => {
      const response = await fetch(`/api/agents/${id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rating, review }),
      });

      if (!response.ok) throw new Error("Failed to submit review");
      return response.json();
    },
    onSuccess: () => {
      setReviewText("");
      setReviewRating("5");
      toast({
        title: "Review Submitted",
        description: "Thank you for your feedback!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/agents", id, "reviews"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit review",
        variant: "destructive",
      });
    },
  });

  const upvoteMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/agents/${id}/upvote`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) throw new Error("Failed to toggle upvote");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/agents/${id}/upvotes`] });
      refetchUpvoted();
    },
  });

  const requestMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await fetch(`/api/agents/${id}/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ message }),
      });

      if (!response.ok) throw new Error("Failed to submit request");
      return response.json();
    },
    onSuccess: () => {
      setRequestMessage("");
      toast({
        title: "Request Sent",
        description: "Your request has been sent to the agent creator!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send request",
        variant: "destructive",
      });
    },
  });

  const handleTryAgent = () => {
    window.location.href = `/checkout/${id}`;
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: agent?.title,
        text: agent?.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied",
        description: "Agent link copied to clipboard",
      });
    }
  };

  const submitReview = () => {
    if (!reviewRating || !reviewText.trim()) {
      toast({
        title: "Invalid Review",
        description: "Please provide both a rating and review text",
        variant: "destructive",
      });
      return;
    }
    reviewMutation.mutate({ rating: parseInt(reviewRating), review: reviewText });
  };

  const handleUpvote = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to upvote agents",
        variant: "destructive",
      });
      return;
    }
    upvoteMutation.mutate();
  };

  const handleRequest = () => {
    if (!requestMessage.trim()) {
      toast({
        title: "Message Required",
        description: "Please enter a message for your request",
        variant: "destructive",
      });
      return;
    }
    requestMutation.mutate(requestMessage);
  };

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch(`/api/agents/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content }),
      });

      if (!response.ok) throw new Error("Failed to create comment");
      return response.json();
    },
    onSuccess: () => {
      setCommentText("");
      toast({
        title: "Comment Posted",
        description: "Your comment has been posted!",
      });
      refetchComments();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to post comment",
        variant: "destructive",
      });
    },
  });

  const editCommentMutation = useMutation({
    mutationFn: async ({ commentId, content }: { commentId: string; content: string }) => {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content }),
      });

      if (!response.ok) throw new Error("Failed to update comment");
      return response.json();
    },
    onSuccess: () => {
      setEditingComment(null);
      setEditCommentText("");
      toast({
        title: "Comment Updated",
        description: "Your comment has been updated!",
      });
      refetchComments();
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      const response = await fetch(`/api/comments/${commentId}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) throw new Error("Failed to delete comment");
    },
    onSuccess: () => {
      toast({
        title: "Comment Deleted",
        description: "Your comment has been deleted",
      });
      refetchComments();
    },
  });

  const handleComment = () => {
    if (!commentText.trim()) {
      toast({
        title: "Comment Required",
        description: "Please enter a comment",
        variant: "destructive",
      });
      return;
    }
    commentMutation.mutate(commentText);
  };

  const handleEditComment = (commentId: string) => {
    editCommentMutation.mutate({ commentId, content: editCommentText });
  };

  const handleDeleteComment = (commentId: string) => {
    deleteCommentMutation.mutate(commentId);
  };

  if (agentLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="h-6 w-32 mb-6" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6">
                <div className="flex items-start gap-6 mb-6">
                  <Skeleton className="h-24 w-24 rounded-lg" />
                  <div className="flex-1">
                    <Skeleton className="h-8 w-3/4 mb-2" />
                    <Skeleton className="h-5 w-1/2 mb-4" />
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-6 w-20" />
                    </div>
                  </div>
                </div>
                <Skeleton className="h-24 w-full mb-4" />
                <div className="flex gap-4">
                  <Skeleton className="h-10 flex-1" />
                  <Skeleton className="h-10 w-32" />
                </div>
              </Card>

              <Card className="p-6">
                <Skeleton className="h-6 w-32 mb-4" />
                <Skeleton className="h-32 w-full" />
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="p-6">
                <Skeleton className="h-6 w-24 mb-4" />
                <Skeleton className="h-12 w-full mb-4" />
                <Skeleton className="h-10 w-full" />
              </Card>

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

  if (!agent) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-16" data-testid="agent-not-found">
            <h1 className="text-2xl font-bold text-foreground mb-4">Agent not found</h1>
            <p className="text-muted-foreground mb-8">The agent you're looking for doesn't exist or has been removed.</p>
            <Link href="/discover">
              <Button data-testid="button-back-discover">Back to Discover</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="mb-8" data-testid="breadcrumb">
          <ol className="flex items-center space-x-2 text-sm text-muted-foreground">
            <li><Link href="/discover" className="hover:text-primary">Discover</Link></li>
            <li>/</li>
            <li><Badge variant="outline">{agent.category}</Badge></li>
            <li>/</li>
            <li className="text-foreground font-medium">{agent.title}</li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Agent Header */}
            <Card>
              <CardHeader className="p-0">
                {/* Agent Cover Image/Banner */}
                <div className="w-full h-80 bg-gradient-to-br from-primary/20 to-accent/20 rounded-t-lg overflow-hidden relative flex items-center justify-center p-8">
                  {agent.imageUrl ? (
                    <img
                      src={agent.imageUrl.startsWith('/') ? agent.imageUrl : `/uploads/${agent.imageUrl}`}
                      alt={`${agent.title} cover`}
                      className="max-w-full max-h-full object-contain rounded-xl"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/30 to-orange-500/30 flex items-center justify-center rounded-xl">
                      <div className="w-32 h-32 bg-gradient-to-r from-primary to-orange-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-4xl">{agent.title.charAt(0)}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge variant="secondary" data-testid="badge-category">{agent.category}</Badge>
                        {agent.isFeatured && (
                          <Badge className="bg-yellow-500 text-white" data-testid="badge-featured">Featured</Badge>
                        )}
                        <Badge variant="outline" className="text-green-600" data-testid="badge-status">
                          {agent.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <CardTitle className="text-3xl mb-2" data-testid="text-agent-title">{agent.title}</CardTitle>
                      <p className="text-muted-foreground text-lg mb-4" data-testid="text-agent-description">
                        {agent.description}
                      </p>

                      {/* Pricing Info */}
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-5 w-5 text-green-600" />
                          <span className="font-bold text-lg" data-testid="text-price">
                            {agent.pricePerHour && `₦${agent.pricePerHour}/hour`}
                            {agent.pricePerSession && agent.pricePerHour && ' or '}
                            {agent.pricePerSession && `₦${agent.pricePerSession}/session`}
                          </span>
                        </div>
                      </div>

                      {/* Agent Stats */}
                      <div className="flex items-center space-x-6 text-sm">
                        <div className="flex items-center space-x-1">
                          <ThumbsUp className="h-4 w-4 text-green-600" />
                          <span data-testid="text-likes">{interactions?.likes || 0}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 text-yellow-500" />
                          <span data-testid="text-rating">{rating?.rating ? rating.rating.toFixed(1) : '0.0'}</span>
                          <span className="text-muted-foreground">({rating?.count || 0})</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span data-testid="text-problems-solved">{agent.problemsSolved} problems solved</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span data-testid="text-response-time">~{agent.responseTime}min response</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2">
                      <Button
                        variant={userUpvoted ? "default" : "outline"}
                        size="sm"
                        onClick={handleUpvote}
                        disabled={upvoteMutation.isPending}
                        data-testid="button-upvote"
                      >
                        <ThumbsUp className={`h-4 w-4 mr-2 ${userUpvoted ? 'fill-current' : ''}`} />
                        {typeof upvotes?.count === 'number' ? upvotes.count : (upvotes?.count?.count || 0)}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => interactionMutation.mutate('bookmark')}
                        disabled={interactionMutation.isPending}
                        data-testid="button-bookmark"
                      >
                        <Bookmark className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleShare}
                        data-testid="button-share"
                      >
                        <Share2 className="h-4 w-4 mr-2" />
                        Share
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Screenshots Section */}
            {agent.screenshots && agent.screenshots.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Screenshots</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {agent.screenshots.map((screenshot: string, index: number) => (
                      <div key={index} className="aspect-video bg-muted rounded-lg overflow-hidden">
                        <img
                          src={screenshot}
                          alt={`${agent.title} screenshot ${index + 1}`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                          onClick={() => window.open(screenshot, '_blank')}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Try Agent CTA */}
            <Card className="bg-gradient-to-r from-primary/10 to-orange-500/10 border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">Ready to get started?</h3>
                    <p className="text-muted-foreground mb-4">
                      Try this agent now and get help with your tasks. Pay only for what you use.
                    </p>
                    <div className="flex items-center space-x-4">
                      {agent.pricePerHour && (
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-4 w-4 text-green-600" />
                          <span className="font-semibold" data-testid="text-price">
                            ₦{agent.pricePerHour}/hour
                          </span>
                        </div>
                      )}
                      {agent.pricePerSession && (
                        <div className="flex items-center space-x-1">
                          {agent.pricePerHour && <span className="text-muted-foreground">or</span>}
                          <DollarSign className="h-4 w-4 text-green-600" />
                          <span className="font-semibold" data-testid="text-session-price">
                            ₦{agent.pricePerSession}/session
                          </span>
                        </div>
                      )}
                      {!agent.pricePerHour && !agent.pricePerSession && (
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-4 w-4 text-green-600" />
                          <span className="font-semibold text-muted-foreground">
                            Contact for pricing
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <Button
                    size="lg"
                    onClick={handleTryAgent}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-try-agent"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Try It Now
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Request Agent Section */}
            {isAuthenticated && (
              <Card className="mt-8">
                <CardHeader>
                  <CardTitle>Request This Agent</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Send a request to work with this agent
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="request-message">Message</Label>
                    <Textarea
                      id="request-message"
                      placeholder="Describe what you need help with..."
                      value={requestMessage}
                      onChange={(e) => setRequestMessage(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <Button
                    onClick={handleRequest}
                    disabled={requestMutation.isPending}
                    className="w-full"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {requestMutation.isPending ? "Sending..." : "Send Request"}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Reviews Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Reviews & Ratings
                  <Badge variant="outline">
                    {reviews?.length || 0} reviews
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Rating Summary */}
                <div className="mb-6 p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold">{rating?.averageRating?.toFixed(1) || "0.0"}</div>
                      <div className="flex justify-center mb-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < Math.round(rating?.averageRating || 0) ? "text-yellow-400 fill-current" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground">Overall Rating</p>
                    </div>

                    <div className="flex-1">
                      {[5, 4, 3, 2, 1].map((stars) => {
                        const count = reviews?.filter((r: any) => r.rating === stars).length || 0;
                        const percentage = reviews?.length ? (count / reviews.length) * 100 : 0;
                        return (
                          <div key={stars} className="flex items-center gap-2 mb-1">
                            <span className="text-sm w-3">{stars}</span>
                            <Star className="h-3 w-3 text-yellow-400 fill-current" />
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-yellow-400 h-2 rounded-full"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="text-sm text-muted-foreground w-8">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Individual Reviews */}
                {reviews && reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.map((review: any) => (
                      <div key={review.id} className="border border-border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={review.user?.profileImageUrl} />
                              <AvatarFallback>
                                {review.user?.displayName?.charAt(0) || "U"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{review.user?.displayName}</p>
                              <div className="flex items-center gap-2">
                                <div className="flex">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-3 w-3 ${
                                        i < review.rating ? "text-yellow-400 fill-current" : "text-gray-300"
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-sm text-muted-foreground">
                                  {new Date(review.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <p className="text-sm">{review.content}</p>

                        {/* Review Actions */}
                        <div className="flex items-center gap-2 mt-3">
                          <Button variant="ghost" size="sm" className="h-8">
                            <ThumbsUp className="h-3 w-3 mr-1" />
                            Helpful
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8">
                            <Flag className="h-3 w-3 mr-1" />
                            Report
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No reviews yet</h3>
                    <p className="text-muted-foreground">Be the first to leave a review!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Comments Section */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare className="h-5 w-5" />
                  <span data-testid="comments-title">Comments ({comments?.length || 0})</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Add Comment */}
                {isAuthenticated && (
                  <div className="space-y-4">
                    <h4 className="font-semibold text-foreground">Add a comment</h4>
                    <div className="space-y-2">
                      <Textarea
                        placeholder="Write your comment..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        data-testid="textarea-comment"
                      />
                      <Button
                        onClick={handleComment}
                        disabled={commentMutation.isPending}
                        data-testid="button-submit-comment"
                      >
                        {commentMutation.isPending ? "Posting..." : "Post Comment"}
                      </Button>
                    </div>
                  </div>
                )}

                <Separator />

                {/* Comments List */}
                <div className="space-y-4">
                  {comments && comments.length > 0 ? (
                    comments.map((comment: any) => (
                      <div key={comment.id} className="space-y-2 border-l-2 border-muted pl-4" data-testid={`comment-${comment.id}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-2">
                            <Avatar className="h-8 w-8">
                              <AvatarImage src={comment.user?.profileImageUrl} />
                              <AvatarFallback>{comment.user?.firstName?.[0] || 'U'}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-medium text-sm" data-testid={`comment-author-${comment.id}`}>
                                  {comment.user?.firstName || 'User'}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(comment.createdAt).toLocaleDateString()}
                                  {comment.updatedAt !== comment.createdAt && " (edited)"}
                                </span>
                              </div>
                            </div>
                          </div>
                          {/* Comment Actions */}
                          {user?.id === comment.userId && (
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingComment(comment.id);
                                  setEditCommentText(comment.content);
                                }}
                                data-testid={`button-edit-comment-${comment.id}`}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteComment(comment.id)}
                                data-testid={`button-delete-comment-${comment.id}`}
                              >
                                Delete
                              </Button>
                            </div>
                          )}
                        </div>

                        {/* Comment Content */}
                        {editingComment === comment.id ? (
                          <div className="space-y-2 ml-10">
                            <Textarea
                              value={editCommentText}
                              onChange={(e) => setEditCommentText(e.target.value)}
                              data-testid={`textarea-edit-comment-${comment.id}`}
                            />
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                onClick={() => handleEditComment(comment.id)}
                                disabled={editCommentMutation.isPending}
                              >
                                Save
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingComment(null);
                                  setEditCommentText("");
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground ml-10" data-testid={`comment-content-${comment.id}`}>
                            {comment.content}
                          </p>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8" data-testid="no-comments">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">No comments yet. Be the first to comment!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Creator Info */}
            <Card>
              <CardHeader>
                <CardTitle>Created by</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-3 mb-4">
                  <Avatar>
                    <AvatarImage src={agent.creator?.profileImageUrl} />
                    <AvatarFallback>
                      {agent.creator?.firstName?.[0] || agent.creator?.lastName?.[0] || 'C'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium" data-testid="text-creator-name">
                      {agent.creator?.firstName || 'Creator'} {agent.creator?.lastName || ''}
                    </p>
                    <p className="text-sm text-muted-foreground">Creator</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => interactionMutation.mutate('follow')}
                  disabled={interactionMutation.isPending}
                  data-testid="button-follow-creator"
                >
                  Follow Creator
                </Button>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Weekly Problems Solved</span>
                  <span className="font-semibold" data-testid="text-weekly-problems">{agent.weeklyProblemsSolved || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Earnings</span>
                  <span className="font-semibold" data-testid="text-total-earnings">₦{agent.totalEarnings || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Active Since</span>
                  <span className="font-semibold" data-testid="text-created-date">
                    {agent.createdAt ? new Date(agent.createdAt).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    }) : 'N/A'}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Related Agents */}
            <Card>
              <CardHeader>
                <CardTitle>Related Agents</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  More agents in the {agent.category} category
                </p>
                <Link href={`/discover?category=${agent.category}`}>
                  <Button variant="outline" className="w-full" data-testid="button-view-category">
                    View All {agent.category} Agents
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}