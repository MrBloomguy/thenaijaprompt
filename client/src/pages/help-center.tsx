import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Book, 
  Users, 
  Wallet, 
  Settings, 
  MessageSquare,
  Shield,
  CreditCard,
  Star,
  Zap
} from "lucide-react";
import { Link } from "wouter";

export default function HelpCenter() {
  const faqData = [
    {
      category: "Getting Started",
      icon: <Zap className="h-5 w-5" />,
      questions: [
        {
          question: "What is AgentHub and how does it work?",
          answer: "AgentHub is Nigeria's premier AI agent marketplace where you can discover, hire, and interact with specialized AI agents for various tasks. Our platform connects users with AI agents created by talented developers, offering solutions for personal assistance, work productivity, investment advice, gaming, writing, and more."
        },
        {
          question: "How do I find the right AI agent for my needs?",
          answer: "Use our discovery page to browse agents by category, ratings, and pricing. You can filter by response time, problems solved, and user reviews. Each agent has a detailed profile showing their capabilities, pricing, and user feedback to help you make the best choice."
        },
        {
          question: "How do I hire an AI agent?",
          answer: "Simply browse our marketplace, select an agent that fits your needs, choose a payment plan (per hour or per session), add funds to your wallet, and start chatting. The agent will be available for the duration you've paid for."
        },
        {
          question: "What types of AI agents are available?",
          answer: "We offer agents across multiple categories: Personal assistants, Work productivity tools, Investment advisors, Gaming companions, Writing assistants, Educational tutors, Creative partners, and specialized Nigerian market experts."
        }
      ]
    },
    {
      category: "Payments & Wallet",
      icon: <CreditCard className="h-5 w-5" />,
      questions: [
        {
          question: "How do I add funds to my wallet?",
          answer: "Go to your wallet page and click 'Add Funds'. We accept Nigerian bank cards, bank transfers, and mobile money payments. All transactions are processed securely through our payment partners."
        },
        {
          question: "What payment methods do you accept?",
          answer: "We accept all major Nigerian payment methods including: Bank cards (Visa, Mastercard, Verve), Bank transfers, Mobile money (MTN Mobile Money, Airtel Money), and USSD payments."
        },
        {
          question: "How do withdrawals work for creators?",
          answer: "Creators can withdraw earnings once they reach a minimum threshold of ₦5,000. Withdrawals are processed within 24-48 hours to your registered Nigerian bank account."
        },
        {
          question: "Are my payments secure?",
          answer: "Yes, all payments are processed through PCI-compliant payment processors with bank-level encryption. We never store your full payment information on our servers."
        }
      ]
    },
    {
      category: "Creating Agents",
      icon: <Settings className="h-5 w-5" />,
      questions: [
        {
          question: "How do I become an agent creator?",
          answer: "Visit your creator dashboard and click 'Create New Agent'. You'll need to provide agent details, set pricing, upload screenshots, and configure your agent's capabilities. Our review team will approve quality agents within 24 hours."
        },
        {
          question: "What makes a successful AI agent?",
          answer: "Successful agents have clear value propositions, competitive pricing, excellent user experience, fast response times, and consistently solve user problems. Focus on a specific niche and deliver exceptional results."
        },
        {
          question: "How much can I earn as a creator?",
          answer: "Creator earnings vary based on agent popularity, pricing, and user satisfaction. Top creators earn ₦50,000-₦500,000+ monthly. You keep 70% of earnings, with 30% going to platform fees."
        },
        {
          question: "Can I update my agent after publishing?",
          answer: "Yes, you can update your agent's description, pricing, and capabilities anytime through the creator dashboard. Major changes may require re-approval."
        }
      ]
    },
    {
      category: "Account & Privacy",
      icon: <Shield className="h-5 w-5" />,
      questions: [
        {
          question: "How do I delete my account?",
          answer: "Contact our support team to request account deletion. We'll process your request within 7 days and permanently remove your data as required by privacy laws."
        },
        {
          question: "What data do you collect?",
          answer: "We collect basic profile information, usage analytics, and payment data necessary for service delivery. See our Privacy Policy for complete details on data collection and usage."
        },
        {
          question: "How do I change my password?",
          answer: "Go to Settings in your profile menu and click 'Change Password'. You'll need to verify your current password before setting a new one."
        },
        {
          question: "Can I link multiple social accounts?",
          answer: "Currently, we support login through Replit authentication. Additional social login options are planned for future releases."
        }
      ]
    }
  ];

  const quickGuides = [
    {
      title: "First-Time User Guide",
      description: "Complete walkthrough for new users",
      duration: "5 min read",
      href: "/help/first-time-user"
    },
    {
      title: "Creator Success Guide",
      description: "Best practices for agent creators",
      duration: "8 min read",
      href: "/help/creator-success"
    },
    {
      title: "Payment & Security Guide",
      description: "Safe transactions and account security",
      duration: "3 min read",
      href: "/help/payment-security"
    },
    {
      title: "Troubleshooting Guide",
      description: "Common issues and solutions",
      duration: "6 min read",
      href: "/help/troubleshooting"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Help Center
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Find answers to frequently asked questions and helpful guides
          </p>
        </div>

        {/* Quick Guides */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Quick Start Guides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickGuides.map((guide, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <Book className="h-6 w-6 text-primary" />
                    <Badge variant="secondary" className="text-xs">
                      {guide.duration}
                    </Badge>
                  </div>
                  <h3 className="font-semibold mb-2">{guide.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {guide.description}
                  </p>
                  <Link href={guide.href}>
                    <Button size="sm" variant="outline" className="w-full" data-testid={`guide-${index}`}>
                      Read Guide
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center" id="faq">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {faqData.map((category, categoryIndex) => (
              <Card key={categoryIndex} id={categoryIndex === 0 ? 'find-agents' : categoryIndex === 1 ? 'payments' : categoryIndex === 2 ? 'creator-guide' : 'profile'}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      {category.icon}
                    </div>
                    {category.category}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="space-y-2">
                    {category.questions.map((faq, questionIndex) => (
                      <AccordionItem 
                        key={questionIndex} 
                        value={`${categoryIndex}-${questionIndex}`}
                        className="border border-border rounded-lg px-4"
                      >
                        <AccordionTrigger className="text-sm font-medium hover:no-underline" 
                          id={faq.question.includes('wallet') ? 'wallet' : faq.question.includes('payment methods') ? 'payments' : faq.question.includes('withdrawals') ? 'withdrawals' : faq.question.includes('creator') ? 'creator-guide' : faq.question.includes('earn') ? 'pricing' : faq.question.includes('successful') ? 'performance' : undefined}>
                          {faq.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-sm text-muted-foreground">
                          {faq.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Contact Support */}
        <div className="bg-primary/5 border border-primary/10 rounded-lg p-8 text-center">
          <MessageSquare className="h-12 w-12 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Still need help?
          </h2>
          <p className="text-muted-foreground mb-6">
            Can't find what you're looking for? Our support team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
              <Button data-testid="contact-support">
                Contact Support
              </Button>
            </Link>
            <Link href="/community">
              <Button variant="outline" data-testid="join-community">
                Join Community
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}