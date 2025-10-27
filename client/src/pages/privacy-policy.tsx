import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  Database, 
  Users, 
  Lock, 
  Globe,
  Eye,
  UserCheck,
  Clock,
  AlertTriangle,
  Mail
} from "lucide-react";

export default function PrivacyPolicy() {
  const lastUpdated = "December 1, 2024";

  const dataTypes = [
    {
      category: "Personal Information",
      description: "Information that identifies you personally",
      examples: ["Name", "Email address", "Phone number", "Profile photo", "Date of birth"],
      icon: <UserCheck className="h-5 w-5" />
    },
    {
      category: "Account Information",
      description: "Information related to your AgentHub account",
      examples: ["Username", "Account settings", "Preferences", "Subscription status", "Payment history"],
      icon: <Users className="h-5 w-5" />
    },
    {
      category: "Usage Data",
      description: "Information about how you use our platform",
      examples: ["Pages visited", "Features used", "Time spent", "Device information", "IP address"],
      icon: <Eye className="h-5 w-5" />
    },
    {
      category: "Communication Data",
      description: "Your interactions on the platform",
      examples: ["Chat messages", "Support tickets", "Reviews", "Comments", "Agent interactions"],
      icon: <Mail className="h-5 w-5" />
    },
    {
      category: "Financial Information",
      description: "Payment and billing related data",
      examples: ["Wallet balance", "Transaction history", "Payment methods", "Billing address", "Tax information"],
      icon: <Lock className="h-5 w-5" />
    }
  ];

  const dataUses = [
    "Provide and maintain AgentHub services",
    "Process payments and manage your wallet",
    "Enable communication between users and AI agents", 
    "Send important updates and notifications",
    "Improve our platform through analytics",
    "Prevent fraud and ensure platform security",
    "Comply with legal and regulatory requirements",
    "Personalize your platform experience"
  ];

  const userRights = [
    {
      right: "Access Your Data",
      description: "Request a copy of all personal data we hold about you",
      icon: <Database className="h-4 w-4" />
    },
    {
      right: "Correct Inaccuracies", 
      description: "Update or correct any inaccurate personal information",
      icon: <UserCheck className="h-4 w-4" />
    },
    {
      right: "Delete Your Data",
      description: "Request deletion of your personal data (with some exceptions)",
      icon: <AlertTriangle className="h-4 w-4" />
    },
    {
      right: "Data Portability",
      description: "Export your data in a machine-readable format",
      icon: <Globe className="h-4 w-4" />
    },
    {
      right: "Restrict Processing",
      description: "Limit how we process your personal data",
      icon: <Lock className="h-4 w-4" />
    },
    {
      right: "Withdraw Consent",
      description: "Withdraw consent for data processing at any time",
      icon: <Shield className="h-4 w-4" />
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Privacy Policy
          </h1>
          <div className="flex items-center justify-center gap-4 mb-6">
            <Badge variant="secondary" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Last Updated: {lastUpdated}
            </Badge>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Your privacy is important to us. This Privacy Policy explains how NaijaPrompt collects, 
            uses, and protects your personal information when you use our AI agent marketplace.
          </p>
        </div>

        {/* Privacy Commitment */}
        <Card className="mb-8 border-green-200 bg-green-50 dark:bg-green-950/10 dark:border-green-800">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Shield className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                  Our Privacy Commitment
                </h3>
                <p className="text-sm text-green-800 dark:text-green-200">
                  We are committed to protecting your privacy and being transparent about how we handle your data. 
                  We collect only what's necessary to provide our services and never sell your personal information to third parties.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Information We Collect */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">Information We Collect</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dataTypes.map((type, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-lg">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      {type.icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">{type.category}</h3>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">{type.description}</p>
                  <ul className="space-y-1">
                    {type.examples.map((example, exampleIndex) => (
                      <li key={exampleIndex} className="text-xs text-muted-foreground flex items-center gap-2">
                        <div className="w-1 h-1 bg-primary rounded-full"></div>
                        {example}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* How We Use Information */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              How We Use Your Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-6">
              We use the information we collect for the following purposes:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dataUses.map((use, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                  </div>
                  <p className="text-sm text-muted-foreground">{use}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Data Sharing */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Data Sharing and Disclosure
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-3">We DO NOT sell your personal information</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  AgentHub does not sell, rent, or trade your personal information to third parties for their marketing purposes.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-3">When we may share information:</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium">Service Providers</p>
                      <p className="text-xs text-muted-foreground">With trusted partners who help us provide services (payment processors, cloud providers)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium">Legal Requirements</p>
                      <p className="text-xs text-muted-foreground">When required by law, court order, or to protect our rights and safety</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium">Business Transfers</p>
                      <p className="text-xs text-muted-foreground">In case of merger, acquisition, or sale of business assets</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium">With Your Consent</p>
                      <p className="text-xs text-muted-foreground">When you explicitly agree to share information with specific third parties</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Security */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Data Security and Protection
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Technical Safeguards</h3>
                <ul className="space-y-2">
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <div className="w-1 h-1 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    SSL/TLS encryption for data in transit
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <div className="w-1 h-1 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    AES-256 encryption for data at rest
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <div className="w-1 h-1 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    Regular security audits and assessments
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <div className="w-1 h-1 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    Secure cloud infrastructure with AWS/Google Cloud
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Access Controls</h3>
                <ul className="space-y-2">
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <div className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    Limited employee access on need-to-know basis
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <div className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    Multi-factor authentication for admin access
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <div className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    Regular access reviews and permissions updates
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <div className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    Incident response and breach notification procedures
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Your Privacy Rights */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">Your Privacy Rights</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userRights.map((right, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      {right.icon}
                    </div>
                    <h3 className="font-semibold text-sm">{right.right}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground">{right.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button data-testid="exercise-rights">
              Exercise Your Privacy Rights
            </Button>
          </div>
        </div>

        {/* Data Retention */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Data Retention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              We retain your personal information only as long as necessary to provide our services and comply with legal obligations:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2">Account Data</h3>
                <p className="text-sm text-muted-foreground">Retained while your account is active and for 2 years after account deletion</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Financial Records</h3>
                <p className="text-sm text-muted-foreground">Kept for 7 years to comply with tax and financial regulations</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Usage Analytics</h3>
                <p className="text-sm text-muted-foreground">Aggregated data retained for up to 3 years for service improvement</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Support Communications</h3>
                <p className="text-sm text-muted-foreground">Retained for 3 years to provide consistent customer support</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* International Transfers */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              International Data Transfers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              AgentHub is based in Nigeria. If you're using our services from other countries, 
              your information may be transferred to and processed in Nigeria and other countries 
              where our service providers operate.
            </p>
            <p className="text-sm text-muted-foreground">
              We ensure appropriate safeguards are in place when transferring your data internationally, 
              including using standard contractual clauses and working only with providers that meet 
              international data protection standards.
            </p>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Contact Us About Privacy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2">Privacy Questions</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  For questions about this Privacy Policy or your data:
                </p>
                <p className="text-sm">
                  Email: privacy@agenthub.ng<br />
                  Response time: Within 72 hours
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Data Protection Officer</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  For formal privacy requests and complaints:
                </p>
                <p className="text-sm">
                  Email: dpo@agenthub.ng<br />
                  Address: Lagos, Nigeria
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Updates Notice */}
        <div className="text-center p-6 bg-muted/30 rounded-lg">
          <h3 className="font-semibold mb-2">Policy Updates</h3>
          <p className="text-sm text-muted-foreground">
            We may update this Privacy Policy from time to time. We will notify you of any material changes 
            by email and through our platform. The "Last Updated" date at the top indicates when the policy was last revised.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}