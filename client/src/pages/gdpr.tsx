import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  Users, 
  Database, 
  FileText, 
  Mail,
  Download,
  Trash2,
  Edit,
  Eye,
  Lock,
  Clock,
  CheckCircle,
  AlertTriangle,
  Globe
} from "lucide-react";

export default function GDPR() {
  const lastUpdated = "December 1, 2024";

  const gdprRights = [
    {
      title: "Right to Information",
      description: "Know what personal data we collect, why we collect it, and how we use it",
      icon: <FileText className="h-5 w-5" />,
      howToExercise: "Review our Privacy Policy or contact our privacy team for specific details",
      responseTime: "Immediate (via Privacy Policy)"
    },
    {
      title: "Right of Access",
      description: "Request a copy of all personal data we hold about you",
      icon: <Eye className="h-5 w-5" />,
      howToExercise: "Submit a data access request through your account settings or contact privacy team",
      responseTime: "Within 30 days"
    },
    {
      title: "Right to Rectification",
      description: "Correct any inaccurate or incomplete personal data we hold",
      icon: <Edit className="h-5 w-5" />,
      howToExercise: "Update your profile directly or contact support for assistance",
      responseTime: "Within 30 days"
    },
    {
      title: "Right to Erasure",
      description: "Request deletion of your personal data under certain circumstances",
      icon: <Trash2 className="h-5 w-5" />,
      howToExercise: "Submit a deletion request through account settings or contact privacy team",
      responseTime: "Within 30 days"
    },
    {
      title: "Right to Restrict Processing",
      description: "Limit how we process your personal data in certain situations",
      icon: <Lock className="h-5 w-5" />,
      howToExercise: "Contact our privacy team with your specific restriction request",
      responseTime: "Within 30 days"
    },
    {
      title: "Right to Data Portability",
      description: "Receive your personal data in a structured, machine-readable format",
      icon: <Download className="h-5 w-5" />,
      howToExercise: "Request data export through account settings or privacy team",
      responseTime: "Within 30 days"
    },
    {
      title: "Right to Object",
      description: "Object to processing of your personal data for direct marketing or legitimate interests",
      icon: <Shield className="h-5 w-5" />,
      howToExercise: "Adjust marketing preferences in settings or contact privacy team",
      responseTime: "Within 30 days"
    },
    {
      title: "Rights Related to Automated Decision Making",
      description: "Not be subject to decisions based solely on automated processing",
      icon: <Users className="h-5 w-5" />,
      howToExercise: "Contact privacy team to review any automated decisions affecting you",
      responseTime: "Within 30 days"
    }
  ];

  const legalBases = [
    {
      basis: "Consent",
      description: "When you explicitly agree to processing",
      examples: ["Marketing emails", "Optional analytics", "Non-essential cookies"],
      canWithdraw: true
    },
    {
      basis: "Contract",
      description: "Processing necessary to provide our services",
      examples: ["Account creation", "Payment processing", "Service delivery"],
      canWithdraw: false
    },
    {
      basis: "Legal Obligation",
      description: "Required by law",
      examples: ["Tax records", "Financial compliance", "Legal proceedings"],
      canWithdraw: false
    },
    {
      basis: "Legitimate Interest",
      description: "For our legitimate business interests",
      examples: ["Security monitoring", "Service improvement", "Analytics"],
      canWithdraw: true
    }
  ];

  const dataCategories = [
    {
      category: "Identity Data",
      description: "Information that identifies you",
      examples: ["Name", "Username", "Date of birth"],
      retention: "Account lifetime + 2 years",
      canDelete: true
    },
    {
      category: "Contact Data", 
      description: "How to reach you",
      examples: ["Email address", "Phone number", "Billing address"],
      retention: "Account lifetime + 2 years",
      canDelete: true
    },
    {
      category: "Financial Data",
      description: "Payment and billing information",
      examples: ["Payment card details", "Bank account", "Transaction history"],
      retention: "7 years (legal requirement)",
      canDelete: false
    },
    {
      category: "Transaction Data",
      description: "Details about services you purchase",
      examples: ["Agent interactions", "Payment history", "Service usage"],
      retention: "7 years (legal requirement)",
      canDelete: false
    },
    {
      category: "Technical Data",
      description: "Information from your device/browser",
      examples: ["IP address", "Browser type", "Device information"],
      retention: "2 years",
      canDelete: true
    },
    {
      category: "Profile Data",
      description: "Your preferences and settings",
      examples: ["Preferences", "Settings", "Account configuration"],
      retention: "Account lifetime",
      canDelete: true
    },
    {
      category: "Usage Data",
      description: "How you use our services",
      examples: ["Page views", "Feature usage", "Session data"],
      retention: "3 years",
      canDelete: true
    },
    {
      category: "Marketing Data",
      description: "Your preferences for marketing",
      examples: ["Email preferences", "Communication history"],
      retention: "Until consent withdrawn",
      canDelete: true
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Shield className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            GDPR Compliance
          </h1>
          <div className="flex items-center justify-center gap-4 mb-6">
            <Badge variant="secondary" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Last Updated: {lastUpdated}
            </Badge>
            <Badge className="flex items-center gap-2">
              <Globe className="h-4 w-4" />
              EU GDPR Compliant
            </Badge>
          </div>
          <p className="text-lg text-muted-foreground max-w-4xl mx-auto">
            AgentHub is committed to protecting your privacy and complying with the General Data Protection Regulation (GDPR). 
            This page explains your rights under GDPR and how we ensure your data protection.
          </p>
        </div>

        {/* GDPR Compliance Statement */}
        <Card className="mb-8 border-green-200 bg-green-50 dark:bg-green-950/10 dark:border-green-800">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                  Our GDPR Commitment
                </h3>
                <p className="text-sm text-green-800 dark:text-green-200">
                  AgentHub fully complies with GDPR requirements for all users, regardless of location. 
                  We implement privacy by design, maintain transparent data practices, and respect all your data protection rights. 
                  Your privacy is fundamental to how we operate.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Your GDPR Rights */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center">Your Data Protection Rights</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {gdprRights.map((right, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-base">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      {right.icon}
                    </div>
                    <span>{right.title}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{right.description}</p>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium mb-1">How to Exercise:</p>
                      <p className="text-xs text-muted-foreground">{right.howToExercise}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium">Response Time:</span>
                      <Badge variant="secondary" className="text-xs">
                        {right.responseTime}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button size="lg" data-testid="exercise-gdpr-rights">
              <FileText className="h-4 w-4 mr-2" />
              Exercise Your Rights
            </Button>
          </div>
        </div>

        {/* Legal Basis for Processing */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">Legal Basis for Processing Your Data</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {legalBases.map((basis, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base">
                    <span>{basis.basis}</span>
                    <Badge variant={basis.canWithdraw ? "default" : "secondary"}>
                      {basis.canWithdraw ? "Can Object" : "Required"}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{basis.description}</p>
                  <div>
                    <p className="text-sm font-medium mb-2">Examples:</p>
                    <ul className="space-y-1">
                      {basis.examples.map((example, exampleIndex) => (
                        <li key={exampleIndex} className="text-sm text-muted-foreground flex items-center gap-2">
                          <div className="w-1 h-1 bg-primary rounded-full flex-shrink-0"></div>
                          {example}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Data Categories and Retention */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">Data We Process and Retention</h2>
          <div className="space-y-4">
            {dataCategories.map((category, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Database className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold">{category.category}</h3>
                        <Badge variant={category.canDelete ? "default" : "secondary"}>
                          {category.canDelete ? "Can Delete" : "Legal Requirement"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{category.description}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium mb-1">Examples:</p>
                          <div className="flex flex-wrap gap-1">
                            {category.examples.map((example, exampleIndex) => (
                              <Badge key={exampleIndex} variant="outline" className="text-xs">
                                {example}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-medium mb-1">Retention Period:</p>
                          <p className="text-xs text-muted-foreground">{category.retention}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Data Transfers */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              International Data Transfers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Our Approach</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  When we transfer your data outside the EU/EEA, we ensure appropriate safeguards are in place:
                </p>
                <ul className="space-y-2">
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    Standard Contractual Clauses with service providers
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    Adequacy decisions from EU Commission
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    Additional security measures and encryption
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Transfer Recipients</h3>
                <div className="space-y-3">
                  <div className="p-3 bg-muted/50 rounded">
                    <p className="text-sm font-medium">Cloud Providers (AWS, Google)</p>
                    <p className="text-xs text-muted-foreground">Hosting and data storage</p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded">
                    <p className="text-sm font-medium">Payment Processors (Stripe)</p>
                    <p className="text-xs text-muted-foreground">Payment and billing services</p>
                  </div>
                  <div className="p-3 bg-muted/50 rounded">
                    <p className="text-sm font-medium">Analytics Providers</p>
                    <p className="text-xs text-muted-foreground">Service improvement and analytics</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Breach Notification */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Data Breach Procedures
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Our Response Process</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</div>
                    <p className="text-sm text-muted-foreground">Immediate containment and assessment within 1 hour</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</div>
                    <p className="text-sm text-muted-foreground">Notify authorities within 72 hours if required</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</div>
                    <p className="text-sm text-muted-foreground">Notify affected users without undue delay</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">4</div>
                    <p className="text-sm text-muted-foreground">Provide support and remediation measures</p>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-3">What You Can Expect</h3>
                <ul className="space-y-2">
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <Mail className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                    Clear communication about what happened
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <Shield className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    Steps we're taking to fix the issue
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <Users className="h-4 w-4 text-purple-500 flex-shrink-0 mt-0.5" />
                    Actions you should take to protect yourself
                  </li>
                  <li className="text-sm text-muted-foreground flex items-start gap-2">
                    <Clock className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" />
                    Regular updates on our investigation
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Data Protection Officer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                For GDPR-related questions, complaints, or to exercise your rights:
              </p>
              <div className="space-y-2">
                <p className="text-sm">
                  <span className="font-medium">Email:</span> dpo@agenthub.ng
                </p>
                <p className="text-sm">
                  <span className="font-medium">Address:</span> Lagos, Nigeria
                </p>
                <p className="text-sm">
                  <span className="font-medium">Response time:</span> Within 30 days
                </p>
              </div>
              <Button className="w-full mt-4" data-testid="contact-dpo">
                Contact DPO
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Supervisory Authority
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                You have the right to lodge a complaint with your local supervisory authority:
              </p>
              <div className="space-y-2">
                <p className="text-sm">
                  <span className="font-medium">EU Users:</span> Your local Data Protection Authority
                </p>
                <p className="text-sm">
                  <span className="font-medium">UK Users:</span> Information Commissioner's Office (ICO)
                </p>
                <p className="text-sm">
                  <span className="font-medium">Nigerian Users:</span> Nigeria Data Protection Commission
                </p>
              </div>
              <Button variant="outline" className="w-full mt-4" data-testid="find-authority">
                Find Your Authority
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Button size="lg" className="h-16 flex flex-col items-center gap-2" data-testid="request-data-copy">
            <Download className="h-5 w-5" />
            <span className="text-sm">Request Data Copy</span>
          </Button>
          <Button size="lg" variant="outline" className="h-16 flex flex-col items-center gap-2" data-testid="update-preferences">
            <Edit className="h-5 w-5" />
            <span className="text-sm">Update Preferences</span>
          </Button>
          <Button size="lg" variant="outline" className="h-16 flex flex-col items-center gap-2" data-testid="delete-account">
            <Trash2 className="h-5 w-5" />
            <span className="text-sm">Delete Account</span>
          </Button>
        </div>

        {/* Final Notice */}
        <div className="text-center p-6 bg-muted/30 rounded-lg">
          <h3 className="font-semibold mb-2">Commitment to Your Privacy</h3>
          <p className="text-sm text-muted-foreground">
            We continuously review and improve our data protection practices to ensure full GDPR compliance. 
            Your trust in us to protect your personal data is something we take very seriously, and we're 
            committed to maintaining the highest standards of data protection.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}