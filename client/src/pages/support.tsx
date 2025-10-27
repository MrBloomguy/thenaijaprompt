import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  HelpCircle, 
  MessageCircle, 
  Book, 
  Users, 
  Mail, 
  Phone,
  ExternalLink,
  Search,
  FileText,
  Zap
} from "lucide-react";
import { Link } from "wouter";

export default function Support() {
  const supportCategories = [
    {
      title: "Getting Started",
      description: "Learn the basics of using AgentHub",
      icon: <Zap className="h-6 w-6" />,
      links: [
        { title: "How to find agents", href: "/help#find-agents" },
        { title: "Making your first payment", href: "/help#payments" },
        { title: "Setting up your profile", href: "/help#profile" }
      ]
    },
    {
      title: "Agent Creation",
      description: "Build and monetize your own AI agents",
      icon: <Book className="h-6 w-6" />,
      links: [
        { title: "Creator guide", href: "/help#creator-guide" },
        { title: "Setting agent pricing", href: "/help#pricing" },
        { title: "Managing agent performance", href: "/help#performance" }
      ]
    },
    {
      title: "Payments & Billing",
      description: "Manage your wallet and transactions",
      icon: <FileText className="h-6 w-6" />,
      links: [
        { title: "Adding funds to wallet", href: "/help#wallet" },
        { title: "Withdrawal process", href: "/help#withdrawals" },
        { title: "Payment troubleshooting", href: "/help#payment-issues" }
      ]
    },
    {
      title: "Technical Support",
      description: "Get help with technical issues",
      icon: <HelpCircle className="h-6 w-6" />,
      links: [
        { title: "Common error fixes", href: "/help#errors" },
        { title: "Browser compatibility", href: "/help#browsers" },
        { title: "Performance optimization", href: "/help#performance-tips" }
      ]
    }
  ];

  const contactOptions = [
    {
      title: "Live Chat Support",
      description: "Get instant help from our support team",
      icon: <MessageCircle className="h-6 w-6 text-green-600" />,
      action: "Start Chat",
      available: "24/7",
      href: "/contact"
    },
    {
      title: "Email Support",
      description: "Send us detailed questions via email",
      icon: <Mail className="h-6 w-6 text-blue-600" />,
      action: "Send Email",
      available: "Response within 2 hours",
      href: "mailto:support@agenthub.ng"
    },
    {
      title: "Community Forum",
      description: "Get help from other users and creators",
      icon: <Users className="h-6 w-6 text-purple-600" />,
      action: "Visit Forum",
      available: "Community-driven",
      href: "/community"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            How can we help you?
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Find answers to your questions and get the support you need
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search for help articles, guides, and FAQs..."
              className="w-full pl-12 pr-4 py-4 text-lg border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              data-testid="search-help"
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {contactOptions.map((option, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-muted rounded-lg">
                    {option.icon}
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {option.available}
                  </Badge>
                </div>
                <h3 className="text-lg font-semibold mb-2">{option.title}</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  {option.description}
                </p>
                <Link href={option.href}>
                  <Button className="w-full" data-testid={`contact-${index}`}>
                    {option.action}
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Support Categories */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center">
            Browse Help Topics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {supportCategories.map((category, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      {category.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{category.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {category.description}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {category.links.map((link, linkIndex) => (
                      <Link key={linkIndex} href={link.href}>
                        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors cursor-pointer">
                          <span className="text-sm font-medium">{link.title}</span>
                          <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Status and Resources */}
        <div className="bg-muted/30 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            System Status & Resources
          </h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium">All systems operational</span>
            </div>
            <div className="flex gap-4">
              <Link href="/api-docs">
                <Button variant="outline" data-testid="link-api-docs">
                  API Documentation
                </Button>
              </Link>
              <Link href="/help">
                <Button variant="outline" data-testid="link-help-center">
                  Help Center
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}