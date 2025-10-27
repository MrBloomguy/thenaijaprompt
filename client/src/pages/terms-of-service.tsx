import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Shield, 
  FileText, 
  Users, 
  CreditCard, 
  AlertTriangle,
  Scale,
  Clock
} from "lucide-react";

export default function TermsOfService() {
  const lastUpdated = "December 1, 2024";

  const sections = [
    {
      id: "acceptance",
      title: "1. Acceptance of Terms",
      icon: <FileText className="h-5 w-5" />,
      content: `By accessing and using AgentHub ("the Platform"), you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these Terms of Service, please do not use our service.

These Terms of Service apply to all visitors, users, creators, and others who access or use the service, including users in Nigeria and internationally.`
    },
    {
      id: "platform-description",
      title: "2. Platform Description",
      icon: <Users className="h-5 w-5" />,
      content: `AgentHub is an online marketplace that connects users with AI agents created by developers and creators. Our platform allows:

• Users to discover, hire, and interact with AI agents across various categories
• Creators to build, publish, and monetize their AI agents
• Secure payment processing and wallet management
• Real-time communication between users and AI agents
• Community features and support resources

The platform operates primarily in Nigeria but serves users globally.`
    },
    {
      id: "user-accounts",
      title: "3. User Accounts and Registration",
      icon: <Users className="h-5 w-5" />,
      content: `To access certain features of the platform, you must register for an account. When creating your account, you agree to:

• Provide accurate, current, and complete information
• Maintain the security of your password and account
• Promptly notify us of any unauthorized use of your account
• Accept responsibility for all activities that occur under your account
• Be at least 18 years old or have parental consent if under 18

You are responsible for safeguarding the password and for all activities under your account. You may not use the service for any illegal or unauthorized purpose.`
    },
    {
      id: "creator-obligations",
      title: "4. Creator Obligations and Rights",
      icon: <Shield className="h-5 w-5" />,
      content: `As a creator on NaijaPromptntHub, you agree to:

• Create original, high-quality AI agents that provide genuine value
• Accurately describe your agent's capabilities and limitations
• Set fair and reasonable pricing for your services
• Respond to user inquiries and provide promised services promptly
• Comply with all applicable laws and regulations
• Respect intellectual property rights of others

Creators retain ownership of their original content but grant AgentHub a license to display, distribute, and promote their agents on the platform. AgentHub reserves the right to remove agents that violate these terms or provide poor user experiences.`
    },
    {
      id: "payments-billing",
      title: "5. Payments and Billing",
      icon: <CreditCard className="h-5 w-5" />,
      content: `Payment terms and conditions:

• All payments are processed in Nigerian Naira (NGN) or other supported currencies
• Users must maintain sufficient wallet balance to hire agents
• Creators receive 70% of earnings, with 30% platform commission
• Payments are processed through secure, PCI-compliant payment processors
• Refunds are handled on a case-by-case basis according to our refund policy
• Platform fees may change with 30 days advance notice

Users are responsible for any applicable taxes on their transactions. Creators must comply with tax obligations in their jurisdiction.`
    },
    {
      id: "prohibited-conduct",
      title: "6. Prohibited Conduct",
      icon: <AlertTriangle className="h-5 w-5" />,
      content: `The following activities are strictly prohibited:

• Creating fake accounts or impersonating others
• Uploading malicious code, viruses, or harmful content
• Engaging in fraudulent activities or payment disputes
• Harassment, abuse, or discrimination against other users
• Spamming or unauthorized marketing communications
• Attempting to circumvent platform security measures
• Scraping or unauthorized data collection from the platform
• Creating agents that promote illegal activities or hate speech
• Violating intellectual property rights of others

Violation of these terms may result in account suspension or termination without notice.`
    },
    {
      id: "intellectual-property",
      title: "7. Intellectual Property Rights",
      icon: <Scale className="h-5 w-5" />,
      content: `Intellectual property rights and ownership:

• AgentHub retains all rights to the platform, software, and branding
• Creators retain ownership of their original agent content and algorithms
• Users retain ownership of their personal data and communications
• All parties respect third-party intellectual property rights
• AgentHub has the right to use platform content for promotional purposes
• DMCA takedown procedures are available for copyright infringement claims

Any unauthorized use of copyrighted material may result in account termination and legal action.`
    },
    {
      id: "platform-availability",
      title: "8. Platform Availability and Modifications",
      icon: <Clock className="h-5 w-5" />,
      content: `Platform availability and service modifications:

• We strive to maintain 99.9% uptime but cannot guarantee uninterrupted service
• Scheduled maintenance will be announced in advance when possible
• We reserve the right to modify, suspend, or discontinue any part of the service
• Major changes to terms or functionality will be communicated with advance notice
• Some features may be temporarily unavailable during updates or maintenance
• We are not liable for any losses resulting from service interruptions

Users will be notified of significant changes through email or platform notifications.`
    },
    {
      id: "limitation-liability",
      title: "9. Limitation of Liability",
      icon: <Shield className="h-5 w-5" />,
      content: `Limitation of liability and disclaimers:

• NaijaPrompt provides the platform "as is" without warranties of any kind
• We are not responsible for the quality, accuracy, or reliability of AI agents
• Our liability is limited to the amount paid by users in the past 12 months
• We are not liable for indirect, incidental, or consequential damages
• Users interact with AI agents at their own risk and discretion
• Creators are solely responsible for their agent's performance and output
• We do not guarantee any specific results from using AI agents

Users acknowledge that AI technology has limitations and should use appropriate judgment when relying on AI agent outputs.`
    },
    {
      id: "dispute-resolution",
      title: "10. Dispute Resolution and Governing Law",
      icon: <Scale className="h-5 w-5" />,
      content: `Dispute resolution procedures:

• We encourage users to first contact our support team to resolve disputes
• Mediation may be required before pursuing formal legal action
• These terms are governed by the laws of the Federal Republic of Nigeria
• Legal disputes will be resolved in competent courts in Lagos, Nigeria
• Class action lawsuits are not permitted under these terms
• International users agree to Nigerian jurisdiction for dispute resolution

We are committed to fair and prompt resolution of all user concerns through our customer support channels.`
    },
    {
      id: "termination",
      title: "11. Account Termination",
      icon: <AlertTriangle className="h-5 w-5" />,
      content: `Account termination policies:

• Users may terminate their accounts at any time through account settings
• We reserve the right to suspend or terminate accounts for terms violations
• Terminated accounts will lose access to platform features and content
• Outstanding balances will be handled according to our payment policies
• Creators must fulfill pending obligations before account termination
• Data deletion follows our privacy policy and applicable laws
• Appeals for account suspensions can be submitted through support channels

We will provide reasonable notice before termination except in cases of severe violations.`
    },
    {
      id: "changes-terms",
      title: "12. Changes to Terms",
      icon: <FileText className="h-5 w-5" />,
      content: `How we handle changes to these terms:

• Material changes will be announced with at least 30 days notice
• Minor updates may be made without advance notice
• Continued use of the platform constitutes acceptance of updated terms
• Users who disagree with changes may terminate their accounts
• We will maintain previous versions for reference
• Email notifications will be sent to registered users about significant changes

The most current version of these terms is always available on our website.`
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Terms of Service
          </h1>
          <div className="flex items-center justify-center gap-4 mb-6">
            <Badge variant="secondary" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Last Updated: {lastUpdated}
            </Badge>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            These Terms of Service govern your use of AgentHub and outline the rights and responsibilities 
            of all parties using our AI agent marketplace platform.
          </p>
        </div>

        {/* Important Notice */}
        <Card className="mb-8 border-amber-200 bg-amber-50 dark:bg-amber-950/10 dark:border-amber-800">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-2">
                  Important Legal Agreement
                </h3>
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  By using AgentHub, you agree to these Terms of Service. Please read them carefully. 
                  If you don't agree with these terms, please don't use our platform. 
                  These terms include important information about your rights and our limitations of liability.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Terms Content */}
        <div className="space-y-6">
          {sections.map((section, index) => (
            <Card key={section.id} id={section.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-lg">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
                    {section.icon}
                  </div>
                  {section.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  {section.content.split('\n\n').map((paragraph, pIndex) => (
                    <div key={pIndex} className="mb-4 last:mb-0">
                      {paragraph.startsWith('•') ? (
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          {paragraph.split('\n').map((item, itemIndex) => (
                            item.startsWith('•') && (
                              <li key={itemIndex} className="text-muted-foreground">
                                {item.substring(2)}
                              </li>
                            )
                          ))}
                        </ul>
                      ) : (
                        <p className="text-muted-foreground leading-relaxed">
                          {paragraph}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contact Information */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Questions About These Terms?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2">Legal Department</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  For questions about these Terms of Service or legal matters:
                </p>
                <p className="text-sm">
                  Email: legal@agenthub.ng<br />
                  Address: Lagos, Nigeria
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">General Support</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  For general questions and platform support:
                </p>
                <p className="text-sm">
                  Email: support@agenthub.ng<br />
                  Live Chat: Available 24/7
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Effective Date Notice */}
        <div className="text-center mt-8 p-6 bg-muted/30 rounded-lg">
          <p className="text-sm text-muted-foreground">
            These Terms of Service are effective as of {lastUpdated} and will remain in effect 
            except with respect to any changes in its provisions in the future, which will be 
            in effect immediately after being posted on this page.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}