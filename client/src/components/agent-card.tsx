import { useState } from "react";
import { Link } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Heart, 
  Bookmark, 
  Share2, 
  Star, 
  ThumbsUp, 
  Users, 
  Clock,
  DollarSign
} from "lucide-react";

interface Agent {
  id: string;
  title: string;
  description: string;
  category: string;
  pricePerHour?: string;
  pricePerSession?: string;
  imageUrl?: string;
  isActive: boolean;
  isFeatured: boolean;
  creatorId: string;
  problemsSolved: number;
  weeklyProblemsSolved: number;
  responseTime: number;
  creator?: {
    id: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  };
}

interface AgentCardProps {
  agent: Agent;
  showInteractions?: boolean;
}

export default function AgentCard({ agent, showInteractions = true }: AgentCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const interactionMutation = useMutation({
    mutationFn: async (type: 'like' | 'bookmark' | 'follow') => {
      if (!isAuthenticated) {
        throw new Error('401: Unauthorized');
      }
      await apiRequest("POST", `/api/agents/${agent.id}/interact`, { type });
    },
    onSuccess: (_, type) => {
      if (type === 'like') setIsLiked(!isLiked);
      if (type === 'bookmark') setIsBookmarked(!isBookmarked);
      queryClient.invalidateQueries({ queryKey: ["/api/agents"] });
      toast({
        title: "Success",
        description: `Agent ${type}d successfully`,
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
        description: "Failed to update interaction",
        variant: "destructive",
      });
    },
  });

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const url = `${window.location.origin}/agent/${agent.id}`;
    if (navigator.share) {
      navigator.share({
        title: agent.title,
        text: agent.description,
        url: url,
      });
    } else {
      navigator.clipboard.writeText(url);
      toast({
        title: "Link copied",
        description: "Agent link copied to clipboard",
      });
    }
  };

  const handleInteraction = (e: React.MouseEvent, type: 'like' | 'bookmark') => {
    e.preventDefault();
    e.stopPropagation();
    interactionMutation.mutate(type);
  };

  const price = agent.pricePerHour || agent.pricePerSession;
  const priceLabel = agent.pricePerHour ? '/hr' : '/session';

  return (
    <Card className="group hover:shadow-lg transition-all duration-200 cursor-pointer" data-testid={`card-agent-${agent.id}`}>
      <Link href={`/agent/${agent.id}`}>
        <CardContent className="p-4">
          {/* Header with badges and actions */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Badge 
                variant={agent.isActive ? "default" : "secondary"} 
                className={agent.isActive ? "bg-green-100 text-green-800 border-green-200" : ""}
                data-testid={`badge-status-${agent.id}`}
              >
                {agent.isActive ? 'Active' : 'Inactive'}
              </Badge>
              {agent.isFeatured && (
                <Badge className="bg-yellow-500 text-white" data-testid={`badge-featured-${agent.id}`}>
                  Featured
                </Badge>
              )}
              <span className="text-xs text-muted-foreground" data-testid={`text-response-time-${agent.id}`}>
                ~{agent.responseTime}min
              </span>
            </div>
            
            {showInteractions && (
              <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="sm"
                  className={`h-8 w-8 p-0 ${isLiked ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'}`}
                  onClick={(e) => handleInteraction(e, 'like')}
                  disabled={interactionMutation.isPending}
                  data-testid={`button-like-${agent.id}`}
                >
                  <Heart className="h-4 w-4" fill={isLiked ? 'currentColor' : 'none'} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`h-8 w-8 p-0 ${isBookmarked ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}
                  onClick={(e) => handleInteraction(e, 'bookmark')}
                  disabled={interactionMutation.isPending}
                  data-testid={`button-bookmark-${agent.id}`}
                >
                  <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
                  onClick={handleShare}
                  data-testid={`button-share-${agent.id}`}
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Agent cover image */}
          <div className="w-full h-48 bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl mb-3 overflow-hidden relative flex items-center justify-center p-4">
            {agent.imageUrl ? (
              <img 
                src={agent.imageUrl.startsWith('/') ? agent.imageUrl : `/uploads/${agent.imageUrl}`} 
                alt={`${agent.title} cover`}
                className="max-w-full max-h-full object-contain rounded-lg"
                onError={(e) => {
                  // Fallback to gradient if image fails to load
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center rounded-lg">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-orange-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-2xl">{agent.title.charAt(0)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Creator info */}
          <div className="flex items-center mb-2">
            <Avatar className="h-6 w-6 mr-2">
              <AvatarImage src={agent.creator?.profileImageUrl} />
              <AvatarFallback className="text-xs">{agent.creator?.firstName?.[0] || 'C'}</AvatarFallback>
            </Avatar>
            <div className="text-xs text-muted-foreground">
              <span>by </span>
              <span className="text-primary font-medium" data-testid={`text-creator-${agent.id}`}>
                {agent.creator?.firstName || 'Creator'}
              </span>
            </div>
          </div>

          {/* Agent title and description */}
          <h3 className="font-semibold text-foreground mb-2 line-clamp-1" data-testid={`text-agent-title-${agent.id}`}>
            {agent.title}
          </h3>
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2" data-testid={`text-agent-description-${agent.id}`}>
            {agent.description}
          </p>

          {/* Stats */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3 text-sm">
              <div className="flex items-center space-x-1">
                <ThumbsUp className="h-3 w-3 text-green-600" />
                <span className="text-muted-foreground" data-testid={`text-likes-${agent.id}`}>0</span>
              </div>
              <div className="flex items-center space-x-1">
                <Star className="h-3 w-3 text-yellow-500" />
                <span className="text-muted-foreground" data-testid={`text-rating-${agent.id}`}>0.0</span>
              </div>
              <div className="flex items-center space-x-1">
                <Users className="h-3 w-3 text-muted-foreground" />
                <span className="text-muted-foreground text-xs" data-testid={`text-users-${agent.id}`}>{agent.problemsSolved}</span>
              </div>
            </div>
          </div>

          {/* Price and CTA */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="font-bold text-foreground" data-testid={`text-price-${agent.id}`}>
                ₦{price}{priceLabel}
              </span>
            </div>
            <Button 
              size="sm" 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid={`button-try-${agent.id}`}
            >
              Try Now
            </Button>
          </div>

          {/* Problems solved indicator */}
          <div className="mt-3 pt-3 border-t border-border text-xs text-muted-foreground">
            <span data-testid={`text-problems-solved-${agent.id}`}>
              {agent.weeklyProblemsSolved} problems solved this week
            </span>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
