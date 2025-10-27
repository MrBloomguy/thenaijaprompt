import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { 
  Cookie, 
  Settings, 
  BarChart3, 
  Shield, 
  Users,
  Clock,
  AlertTriangle,
  CheckCircle,
  Eye,
  Target
} from "lucide-react";

export default function CookiePolicy() {
  const lastUpdated = "December 1, 2024";
  const [cookieSettings, setCookieSettings] = useState({
    essential: true, // Always true, cannot be disabled
    functional: true,
    analytics: true,
    marketing: false
  });

  const handleCookieChange = (category: string, value: boolean) => {
    setCookieSettings(prev => ({
      ...prev,
      [category]: value
    }));
  };

  const cookieTypes = [
    {
      name: "Essential Cookies",
      description: "Required for the website to function properly and cannot be disabled",
      purpose: "Authentication, security, basic site functionality",
      examples: ["Login session", "CSRF protection", "Language preference", "Security tokens"],
      retention: "Session or up to 1 year",
      canDisable: false,
      icon: <Shield className="h-5 w-5" />
    },
    {
      name: "Functional Cookies",
      description: "Enable enhanced functionality and personalization features",
      purpose: "Remember your preferences and provide better user experience",
      examples: ["Theme preference", "Notification settings", "Dashboard layout", "Recently viewed agents"],
      retention: "Up to 2 years",
      canDisable: true,
      icon: <Settings className="h-5 w-5" />
    },
    {
      name: "Analytics Cookies",
      description: "Help us understand how visitors interact with our website",
      purpose: "Improve our services by analyzing usage patterns and performance",
      examples: ["Google Analytics", "Heatmap data", "Page views", "User interactions"],
      retention: "Up to 2 years",
      canDisable: true,
      icon: <BarChart3 className="h-5 w-5" />
    },
    {
      name: "Marketing Cookies",
      description: "Used to deliver relevant advertisements and track campaign effectiveness",
      purpose: "Show you relevant ads and measure advertising campaign performance",
      examples: ["Google Ads", "Facebook Pixel", "Ad personalization", "Conversion tracking"],
      retention: "Up to 2 years",
      canDisable: true,
      icon: <Target className="h-5 w-5" />
    }
  ];

  const thirdPartyCookies = [
    {
      provider: "Google Analytics",
      purpose: "Website traffic analysis and user behavior tracking",
      cookies: ["_ga", "_gat", "_gid"],
      privacy: "https://policies.google.com/privacy"
    },
    {
      provider: "Stripe",
      purpose: "Payment processing and fraud prevention",
      cookies: ["__stripe_mid", "__stripe_sid"],
      privacy: "https://stripe.com/privacy"
    },
    {
      provider: "Intercom",
      purpose: "Customer support chat functionality",
      cookies: ["intercom-*"],
      privacy: "https://www.intercom.com/legal/privacy"
    },
    {
      provider: "Hotjar",
      purpose: "User experience analysis and session recordings",
      cookies: ["_hjid", "_hjSessionUser_*"],
      privacy: "https://www.hotjar.com/legal/policies/privacy"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Cookie className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Cookie Policy
          </h1>
          <div className="flex items-center justify-center gap-4 mb-6">
            <Badge variant="secondary" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Last Updated: {lastUpdated}
            </Badge>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            This Cookie Policy explains how AgentHub uses cookies and similar technologies 
            to recognize you when you visit our website and use our services.
          </p>
        </div>

        {/* What Are Cookies */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cookie className="h-5 w-5" />
              What Are Cookies?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Cookies are small text files that are stored on your computer or mobile device when you visit a website. 
              They help websites remember information about your visit, which can make it easier to visit the site 
              again and make the site more useful to you.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  First-Party Cookies
                </h3>
                <p className="text-sm text-muted-foreground">
                  Set directly by AgentHub to provide core functionality, remember your preferences, 
                  and analyze how you use our platform.
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Third-Party Cookies
                </h3>
                <p className="text-sm text-muted-foreground">
                  Set by external services we use (like analytics providers) to help us improve 
                  our service and provide you with relevant content.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cookie Settings */}
        <Card className="mb-8 border-blue-200 bg-blue-50 dark:bg-blue-950/10 dark:border-blue-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-100">
              <Settings className="h-5 w-5" />
              Your Cookie Preferences
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-blue-800 dark:text-blue-200 mb-6">
              You can control which cookies we use. Essential cookies cannot be disabled as they're required 
              for the website to function properly.
            </p>
            <div className="space-y-4">
              {cookieTypes.map((type, index) => (
                <div key={index} className="flex items-start justify-between p-4 bg-background rounded-lg border">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary mt-0.5">
                      {type.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-sm">{type.name}</h4>
                        {!type.canDisable && (
                          <Badge variant="secondary" className="text-xs">Required</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{type.description}</p>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium">Retention:</span> {type.retention}
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={cookieSettings[type.name.toLowerCase().split(' ')[0] as keyof typeof cookieSettings]}
                    onCheckedChange={(checked) => handleCookieChange(type.name.toLowerCase().split(' ')[0], checked)}
                    disabled={!type.canDisable}
                    data-testid={`cookie-toggle-${type.name.toLowerCase().replace(' ', '-')}`}
                  />
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <Button className="flex-1" data-testid="save-cookie-preferences">
                Save Preferences
              </Button>
              <Button variant="outline" className="flex-1" data-testid="accept-all-cookies">
                Accept All Cookies
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Types of Cookies */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">Types of Cookies We Use</h2>
          <div className="space-y-6">
            {cookieTypes.map((type, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-lg">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      {type.icon}
                    </div>
                    <div className="flex-1 flex items-center justify-between">
                      <span>{type.name}</span>
                      {type.canDisable ? (
                        <Badge variant="outline">Optional</Badge>
                      ) : (
                        <Badge>Required</Badge>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">{type.description}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-2">Purpose</h4>
                      <p className="text-sm text-muted-foreground">{type.purpose}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Examples</h4>
                      <ul className="space-y-1">
                        {type.examples.map((example, exampleIndex) => (
                          <li key={exampleIndex} className="text-sm text-muted-foreground flex items-center gap-2">
                            <div className="w-1 h-1 bg-primary rounded-full flex-shrink-0"></div>
                            {example}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Third-Party Cookies */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Third-Party Cookies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-6">
              We use cookies from trusted third-party services to enhance your experience. 
              Here are the main third-party services we use:
            </p>
            <div className="space-y-4">
              {thirdPartyCookies.map((provider, index) => (
                <div key={index} className="border border-border rounded-lg p-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between mb-3">
                    <h4 className="font-semibold">{provider.provider}</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(provider.privacy, '_blank')}
                      data-testid={`privacy-link-${index}`}
                    >
                      Privacy Policy
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{provider.purpose}</p>
                  <div>
                    <p className="text-sm font-medium mb-1">Cookie Names:</p>
                    <div className="flex flex-wrap gap-2">
                      {provider.cookies.map((cookie, cookieIndex) => (
                        <Badge key={cookieIndex} variant="secondary" className="text-xs font-mono">
                          {cookie}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Managing Cookies */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              How to Manage Cookies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-3">Browser Settings</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  You can control cookies through your browser settings. Most browsers allow you to:
                </p>
                <ul className="space-y-2">
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    View what cookies are stored and delete them individually
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    Block third-party cookies
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    Block cookies from particular sites
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    Block all cookies from being set
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    Delete all cookies when closing the browser
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-3">Browser-Specific Instructions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/50 rounded">
                    <p className="text-sm font-medium">Google Chrome</p>
                    <p className="text-xs text-muted-foreground">Settings → Privacy and security → Cookies and other site data</p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded">
                    <p className="text-sm font-medium">Mozilla Firefox</p>
                    <p className="text-xs text-muted-foreground">Options → Privacy & Security → Cookies and Site Data</p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded">
                    <p className="text-sm font-medium">Safari</p>
                    <p className="text-xs text-muted-foreground">Preferences → Privacy → Manage Website Data</p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded">
                    <p className="text-sm font-medium">Microsoft Edge</p>
                    <p className="text-xs text-muted-foreground">Settings → Cookies and site permissions → Cookies</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Impact of Disabling Cookies */}
        <Card className="mb-8 border-amber-200 bg-amber-50 dark:bg-amber-950/10 dark:border-amber-800">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-2">
                  Impact of Disabling Cookies
                </h3>
                <p className="text-sm text-amber-800 dark:text-amber-200 mb-3">
                  Disabling cookies may affect your experience on AgentHub:
                </p>
                <ul className="space-y-1">
                  <li className="text-sm text-amber-800 dark:text-amber-200 flex items-start gap-2">
                    <div className="w-1 h-1 bg-amber-600 rounded-full mt-2 flex-shrink-0"></div>
                    You may need to log in repeatedly during your session
                  </li>
                  <li className="text-sm text-amber-800 dark:text-amber-200 flex items-start gap-2">
                    <div className="w-1 h-1 bg-amber-600 rounded-full mt-2 flex-shrink-0"></div>
                    Your preferences and settings may not be saved
                  </li>
                  <li className="text-sm text-amber-800 dark:text-amber-200 flex items-start gap-2">
                    <div className="w-1 h-1 bg-amber-600 rounded-full mt-2 flex-shrink-0"></div>
                    Some features may not work properly
                  </li>
                  <li className="text-sm text-amber-800 dark:text-amber-200 flex items-start gap-2">
                    <div className="w-1 h-1 bg-amber-600 rounded-full mt-2 flex-shrink-0"></div>
                    We won't be able to provide personalized recommendations
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Questions About Cookies?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              If you have questions about our use of cookies or this Cookie Policy, please contact us:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2">Privacy Team</h3>
                <p className="text-sm">
                  Email: privacy@agenthub.ng<br />
                  Response time: Within 48 hours
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">General Support</h3>
                <p className="text-sm">
                  Email: support@agenthub.ng<br />
                  Live chat: Available 24/7
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Updates Notice */}
        <div className="text-center p-6 bg-muted/30 rounded-lg">
          <h3 className="font-semibold mb-2">Policy Updates</h3>
          <p className="text-sm text-muted-foreground">
            We may update this Cookie Policy from time to time to reflect changes in our practices or for legal, 
            operational, or regulatory reasons. We will notify you of any material changes by updating the 
            "Last Updated" date and posting the new policy on our website.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}