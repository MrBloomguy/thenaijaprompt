import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  MessageCircle, 
  Heart, 
  Trophy, 
  ExternalLink,
  Github,
  Twitter,
  MessageSquare,
  BookOpen,
  Calendar,
  Star,
  TrendingUp,
  Zap
} from "lucide-react";
import { SiDiscord, SiTelegram, SiWhatsapp } from "react-icons/si";

export default function Community() {
  const socialPlatforms = [
    {
      name: "Discord Server",
      description: "Join our active Discord community for real-time discussions, help, and announcements.",
      icon: <SiDiscord className="h-6 w-6" />,
      members: "2,847",
      status: "Very Active",
      href: "https://discord.gg/agenthub",
      color: "bg-indigo-500"
    },
    {
      name: "Telegram Group",
      description: "Get instant updates and connect with Nigerian AI enthusiasts.",
      icon: <SiTelegram className="h-6 w-6" />,
      members: "1,523",
      status: "Active",
      href: "https://t.me/agenthubng",
      color: "bg-blue-500"
    },
    {
      name: "WhatsApp Community",
      description: "Join our WhatsApp community for quick support and local discussions.",
      icon: <SiWhatsapp className="h-6 w-6" />,
      members: "892",
      status: "Growing",
      href: "https://wa.me/+2341234567890",
      color: "bg-green-500"
    },
    {
      name: "Twitter/X",
      description: "Follow us for product updates, AI news, and community highlights.",
      icon: <Twitter className="h-6 w-6" />,
      members: "4,126",
      status: "Daily Updates",
      href: "https://twitter.com/agenthubng",
      color: "bg-black"
    }
  ];

  const forumCategories = [
    {
      title: "General Discussion",
      description: "Share ideas, ask questions, and connect with the community",
      icon: <MessageSquare className="h-5 w-5" />,
      posts: 1247,
      color: "bg-blue-500"
    },
    {
      title: "Agent Showcase",
      description: "Show off your agents and discover amazing creations",
      icon: <Star className="h-5 w-5" />,
      posts: 634,
      color: "bg-yellow-500"
    },
    {
      title: "Technical Help",
      description: "Get help with technical issues and development questions",
      icon: <BookOpen className="h-5 w-5" />,
      posts: 892,
      color: "bg-red-500"
    },
    {
      title: "Feature Requests",
      description: "Suggest new features and vote on community proposals",
      icon: <TrendingUp className="h-5 w-5" />,
      posts: 156,
      color: "bg-purple-500"
    }
  ];

  const communityEvents = [
    {
      title: "AI Agent Builders Meetup",
      date: "Dec 15, 2024",
      type: "Virtual Event",
      description: "Monthly meetup for agent creators to share tips and network",
      attendees: 234
    },
    {
      title: "AgentHub Creator Workshop",
      date: "Dec 22, 2024",
      type: "Workshop",
      description: "Learn advanced techniques for building successful AI agents",
      attendees: 89
    },
    {
      title: "Nigerian AI Summit 2025",
      date: "Jan 20, 2025",
      type: "Conference",
      description: "Major AI conference featuring AgentHub creators and experts",
      attendees: 1200
    }
  ];

  const communityStats = [
    { label: "Active Members", value: "8,492", icon: <Users className="h-5 w-5" /> },
    { label: "Daily Messages", value: "1,847", icon: <MessageCircle className="h-5 w-5" /> },
    { label: "Agents Created", value: "2,156", icon: <Zap className="h-5 w-5" /> },
    { label: "Problems Solved", value: "45,231", icon: <Trophy className="h-5 w-5" /> }
  ];

  const guidelines = [
    "Be respectful and constructive in all interactions",
    "Help others and share your knowledge generously",
    "Keep discussions relevant to AI agents and the platform",
    "No spam, self-promotion, or off-topic content",
    "Report bugs and issues through proper channels",
    "Protect privacy and don't share sensitive information"
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Join Our Community
          </h1>
          <p className="text-lg text-muted-foreground mb-6">
            Connect with AI enthusiasts, creators, and experts from across Nigeria and beyond
          </p>
          
          {/* Community Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {communityStats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <div className="p-3 bg-primary/10 rounded-full text-primary">
                    {stat.icon}
                  </div>
                </div>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Social Platforms */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center">
            Connect With Us
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {socialPlatforms.map((platform, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 ${platform.color} rounded-lg text-white`}>
                      {platform.icon}
                    </div>
                    <div className="text-right">
                      <Badge variant="secondary" className="text-xs">
                        {platform.status}
                      </Badge>
                      <div className="text-sm text-muted-foreground mt-1">
                        {platform.members} members
                      </div>
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{platform.name}</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {platform.description}
                  </p>
                  <Button 
                    className="w-full"
                    onClick={() => window.open(platform.href, '_blank')}
                    data-testid={`platform-${index}`}
                  >
                    Join Now
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Forum Categories */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center">
            Community Forum
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {forumCategories.map((category, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-2 ${category.color} rounded-lg text-white`}>
                      {category.icon}
                    </div>
                    <Badge variant="outline">
                      {category.posts} posts
                    </Badge>
                  </div>
                  <h3 className="font-semibold mb-2">{category.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {category.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center">
            <Button size="lg" data-testid="visit-forum">
              Visit Community Forum
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center">
            Upcoming Events
          </h2>
          <div className="space-y-4">
            {communityEvents.map((event, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Calendar className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold">{event.title}</h3>
                        <Badge variant="secondary">{event.type}</Badge>
                      </div>
                      <p className="text-muted-foreground text-sm mb-2">
                        {event.description}
                      </p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="font-medium">{event.date}</span>
                        <span className="text-muted-foreground">
                          {event.attendees} attending
                        </span>
                      </div>
                    </div>
                    <div className="mt-4 md:mt-0 md:ml-6">
                      <Button data-testid={`event-${index}`}>
                        RSVP
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Community Guidelines */}
        <div className="bg-muted/30 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
            Community Guidelines
          </h2>
          <div className="max-w-3xl mx-auto">
            <p className="text-muted-foreground text-center mb-6">
              To maintain a positive and productive environment for everyone, please follow these guidelines:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guidelines.map((guideline, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Heart className="h-3 w-3 text-white" />
                  </div>
                  <p className="text-sm">{guideline}</p>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Button variant="outline" data-testid="full-guidelines">
                Read Full Community Guidelines
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}