import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  SiOpenai,
  SiGoogle,
  SiMeta,
} from "react-icons/si";
import { useState, useEffect } from "react";
import SignInModal from "@/components/sign-in-modal";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";
import { useQuery } from "@tanstack/react-query";

export default function Landing() {
  const [signInModalOpen, setSignInModalOpen] = useState(false);
  const [displayedText, setDisplayedText] = useState("");
  const [showCursor, setShowCursor] = useState(true);
  const fullText = "solve problems";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch all agents to calculate real category counts
  const { data: allAgents = [] } = useQuery({
    queryKey: ['/api/agents'],
  });

  // Calculate category counts from real data
  const getCategoryCount = (category: string) => {
    return allAgents.filter((agent: any) => agent.category === category).length;
  };

  const handleLearnMore = () => {
    const element = document.getElementById("services");
    element?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    let index = 0;
    const typeWriter = () => {
      if (index < fullText.length) {
        setDisplayedText(fullText.slice(0, index + 1));
        index++;
        setTimeout(typeWriter, 100);
      }
    };

    const timer = setTimeout(typeWriter, 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 500);

    return () => clearInterval(cursorInterval);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="bg-background sticky top-0 z-50 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <img src="/Group 29.png" alt="NaijaPrompt" className="w-8 h-8" />
              <span
                className="text-lg font-bold text-foreground"
                data-testid="logo-text"
              >
                NaijaPrompt
              </span>
            </div>
            <div className="flex items-center space-x-4">
              {/* Mobile Menu Button */}
              <button
                className="md:hidden text-foreground"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="mobile-menu-toggle"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  {mobileMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center space-x-8">
                <a
                  href="#hero"
                  className="text-foreground hover:text-muted-foreground transition-colors font-medium"
                  data-testid="nav-home"
                >
                  Home
                </a>
                <a
                  href="#services"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="nav-about"
                >
                  About
                </a>
                <a
                  href="#clients"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="nav-work"
                >
                  Work
                </a>
                <a
                  href="#cta"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="nav-blog"
                >
                  Blog
                </a>
                <a
                  href="#footer"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="nav-contact"
                >
                  Contact
                </a>
                <a
                  href="/discover"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md transition-colors font-medium"
                  data-testid="nav-marketplace"
                >
                  Marketplace
                </a>
                <button
                  onClick={() => setSignInModalOpen(true)}
                  className="border border-border text-muted-foreground hover:bg-muted px-4 py-2 rounded-md transition-colors"
                  data-testid="nav-signin"
                >
                  Sign In
                </button>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-card border-t border-border" data-testid="mobile-menu">
          <div className="px-4 py-3 space-y-3">
            <a
              href="#hero"
              className="block text-foreground hover:text-muted-foreground transition-colors"
              data-testid="mobile-nav-home"
            >
              Home
            </a>
            <a
              href="#services"
              className="block text-muted-foreground hover:text-foreground transition-colors"
              data-testid="mobile-nav-about"
            >
              About
            </a>
            <a
              href="#clients"
              className="block text-muted-foreground hover:text-foreground transition-colors"
              data-testid="mobile-nav-work"
            >
              Work
            </a>
            <a
              href="#cta"
              className="block text-muted-foreground hover:text-foreground transition-colors"
              data-testid="mobile-nav-blog"
            >
              Blog
            </a>
            <a
              href="#footer"
              className="block text-muted-foreground hover:text-foreground transition-colors"
              data-testid="mobile-nav-contact"
            >
              Contact
            </a>
            <div className="flex items-center justify-between py-2">
              <span className="text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>
            <a
              href="/discover"
              className="block bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md transition-colors text-center"
              data-testid="mobile-nav-marketplace"
            >
              Marketplace
            </a>
            <button
              onClick={() => setSignInModalOpen(true)}
              className="w-full border border-border text-muted-foreground hover:bg-muted px-4 py-2 rounded-md transition-colors"
              data-testid="mobile-nav-signin"
            >
              Sign In
            </button>
          </div>
        </div>
      )}

      {/* Hero Section with Floating Elements */}
      <section
        id="hero"
        className="relative bg-background py-20 md:py-32 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <h1
              className="text-5xl md:text-7xl lg:text-8xl font-bold text-foreground mb-6 leading-tight"
              data-testid="hero-title"
            >
              AI Agents that
              <br />
              <span className="text-primary">
                {displayedText}
                <span
                  className={`${showCursor ? "opacity-100" : "opacity-0"} transition-opacity duration-100`}
                >
                  |
                </span>
              </span>
            </h1>
            <p
              className="text-lg md:text-xl text-muted-foreground mb-8 max-w-lg mx-auto"
              data-testid="hero-description"
            >
              Discover, buy, sell, hire, and monetize AI solutions built for
              African businesses.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={handleLearnMore}
                className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 rounded-full font-medium"
                data-testid="button-marketplace"
              >
                Marketplace
              </Button>
              <Button
                onClick={() => (window.location.href = "/creator-dashboard")}
                className="bg-background text-primary border border-primary hover:bg-primary/5 px-8 py-3 rounded-full font-medium"
                data-testid="button-list-agent"
              >
                List an Agent
              </Button>
            </div>
          </div>
        </div>

        {/* Floating AI Platform Logos */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Top left - Custom Agent 1 */}
          <Link
            href="/agent/1"
            className="absolute top-4 left-2 md:top-20 md:left-12 w-12 h-12 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg rotate-12 hover:rotate-6 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
          >
            <img
              src="/883e71c9-d80f-451f-9f8d-49816f8943b4.jpg"
              alt="Agent Logo 1"
              className="w-full h-full object-cover rounded-xl"
            />
          </Link>

          {/* Top right - Grittyflint */}
          <Link
            href="/agent/2"
            className="absolute top-8 right-2 md:top-16 md:right-16 w-12 h-12 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg -rotate-12 hover:-rotate-6 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
            data-testid="link-logo-grittyflint"
          >
            <img
              src="/Grittyflint-Logo-Logomark-.-color-2_1757590887427-Bg8S3rD6.png"
              alt="Grittyflint Logo"
              className="w-6 h-6 md:w-10 md:h-10 object-contain"
            />
          </Link>

          {/* Middle left - Custom Agent 2 */}
          <Link
            href="/agent/3"
            className="absolute top-2/3 left-1 md:top-1/2 md:left-8 w-10 h-10 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg -rotate-6 hover:rotate-0 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
          >
            <img
              src="/bbcfde59-1ea6-4c17-85c0-0a0b71bf513b.jpg"
              alt="Agent Logo 2"
              className="w-full h-full object-cover rounded-xl"
            />
          </Link>

          {/* Middle right - ChatGPT */}
          <Link
            href="/agent/4"
            className="absolute top-3/5 right-1 md:top-1/2 md:right-12 w-10 h-10 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg rotate-6 hover:rotate-12 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
          >
            <SiOpenai className="w-6 h-6 md:w-10 md:h-10 text-black dark:text-white" />
          </Link>

          {/* Bottom left - Gemini */}
          <Link
            href="/agent/5"
            className="absolute bottom-20 left-4 md:bottom-32 md:left-16 w-10 h-10 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg rotate-3 hover:-rotate-3 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
          >
            <SiGoogle className="w-6 h-6 md:w-10 md:h-10 text-blue-500 dark:text-blue-400" />
          </Link>

          {/* Bottom right - Meta AI */}
          <Link
            href="/agent/6"
            className="absolute bottom-16 right-4 md:bottom-24 md:right-8 w-10 h-10 md:w-20 md:h-20 rounded-xl overflow-hidden shadow-lg -rotate-6 hover:rotate-0 transition-transform duration-300 bg-card flex items-center justify-center cursor-pointer pointer-events-auto opacity-30 md:opacity-100"
          >
            <SiMeta className="w-6 h-6 md:w-10 md:h-10 text-blue-600 dark:text-blue-400" />
          </Link>
        </div>

        {/* Nigeria location indicator */}
        <div className="absolute bottom-8 left-8 flex items-center space-x-2 text-muted-foreground">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-sm font-medium" data-testid="location-nigeria">
            Nigeria
          </span>
        </div>
      </section>

      {/* Services Section */}
      <section
        id="services"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24"
      >
        <div className="text-center mb-12 md:mb-20">
          <h2
            className="text-3xl md:text-5xl font-bold text-foreground mb-4 md:mb-6 leading-tight"
            data-testid="services-title"
          >
            Discover powerful AI agents, track top performers, and build your
            own solutions — all in one marketplace built for the African AI workforce.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Discover Agents Card */}
          <Card className="group relative overflow-hidden border-2 border-border hover:border-primary/50 transition-all duration-300 p-6 md:p-8">
            <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950 flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <div className="space-y-4">
              <h3
                className="text-2xl font-bold text-foreground mt-8"
                data-testid="service-discover-title"
              >
                Discover Agents
              </h3>
              <p
                className="text-muted-foreground leading-relaxed"
                data-testid="service-discover-description"
              >
                Browse specialized AI agents across multiple categories.
              </p>
              <div className="pt-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-foreground">200+</span>
                  <span className="text-sm text-muted-foreground">Active Agents</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Solver Meter Card */}
          <Card className="group relative overflow-hidden border-2 border-border hover:border-primary/50 transition-all duration-300 p-6 md:p-8">
            <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950 flex items-center justify-center">
              <svg className="w-6 h-6 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="space-y-4">
              <h3
                className="text-2xl font-bold text-foreground mt-8"
                data-testid="service-solver-title"
              >
                Solver Meter
              </h3>
              <p
                className="text-muted-foreground leading-relaxed"
                data-testid="service-solver-description"
              >
                Track and compare top-performing AI agents with transparent performance metrics.
              </p>
              <div className="pt-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-foreground">98%</span>
                  <span className="text-sm text-muted-foreground">Success Rate</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Creator Program Card */}
          <Card className="group relative overflow-hidden border-2 border-border hover:border-primary/50 transition-all duration-300 p-6 md:p-8 md:col-span-2 lg:col-span-1">
            <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-green-50 dark:bg-green-950 flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div className="space-y-4">
              <h3
                className="text-2xl font-bold text-foreground mt-8"
                data-testid="service-creator-title"
              >
                Creator Program
              </h3>
              <p
                className="text-muted-foreground leading-relaxed"
                data-testid="service-creator-description"
              >
                Build, deploy, and monetize your own AI agents with comprehensive creator tools.
              </p>
              <div className="pt-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-foreground">₦50k+</span>
                  <span className="text-sm text-muted-foreground">Avg. Monthly Earnings</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Platform Stats */}
        <div className="mt-16 md:mt-24">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            <div className="text-center p-4 md:p-6">
              <div className="text-3xl md:text-4xl font-bold text-foreground mb-2">10k+</div>
              <div className="text-sm md:text-base text-muted-foreground">Active Users</div>
            </div>
            <div className="text-center p-4 md:p-6">
              <div className="text-3xl md:text-4xl font-bold text-foreground mb-2">50k+</div>
              <div className="text-sm md:text-base text-muted-foreground">Problems Solved</div>
            </div>
            <div className="text-center p-4 md:p-6">
              <div className="text-3xl md:text-4xl font-bold text-foreground mb-2">4.8/5</div>
              <div className="text-sm md:text-base text-muted-foreground">Average Rating</div>
            </div>
            <div className="text-center p-4 md:p-6">
              <div className="text-3xl md:text-4xl font-bold text-foreground mb-2">24/7</div>
              <div className="text-sm md:text-base text-muted-foreground">Agent Availability</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="clients" className="bg-muted/30 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2
              className="text-3xl md:text-4xl font-bold text-foreground mb-4"
              data-testid="categories-title"
            >
              Agent Categories
            </h2>
            <p
              className="text-base md:text-lg text-muted-foreground max-w-3xl mx-auto"
              data-testid="categories-description"
            >
              Explore AI agents across diverse categories — from personal
              assistance to business solutions, find the perfect agent for your
              needs.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {[
              {
                icon: "👤",
                name: "Personal",
                desc: "Life assistants and personal help",
              },
              {
                icon: "💼",
                name: "Work",
                desc: "Productivity and workplace tools",
              },
              {
                icon: "📈",
                name: "Investment",
                desc: "Financial advice and analysis",
              },
              {
                icon: "🎮",
                name: "Game",
                desc: "Gaming assistants and guides",
              },
              {
                icon: "✍️",
                name: "Writing",
                desc: "Content creation and editing",
              },
              {
                icon: "📚",
                name: "Education",
                desc: "Learning and tutoring support",
              },
              {
                icon: "🏥",
                name: "Health",
                desc: "Wellness and medical guidance",
              },
              {
                icon: "🏢",
                name: "Business",
                desc: "Strategy and operations help",
              },
            ].map((category, index) => {
              const count = getCategoryCount(category.name);
              return (
              <Card
                key={index}
                className="group p-5 md:p-6 bg-background hover:bg-accent/5 border border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg cursor-pointer"
                data-testid={`category-card-${index}`}
              >
                <div className="space-y-3">
                  <div className="w-14 h-14 rounded-xl bg-muted group-hover:bg-primary/10 flex items-center justify-center text-3xl transition-colors duration-300">
                    {category.icon}
                  </div>
                  <div>
                    <h4
                      className="font-bold text-foreground mb-1 text-lg"
                      data-testid={`category-name-${index}`}
                    >
                      {category.name}
                    </h4>
                    <p
                      className="text-sm text-muted-foreground mb-2"
                      data-testid={`category-description-${index}`}
                    >
                      {category.desc}
                    </p>
                    <p className="text-xs font-medium text-primary">
                      {count === 0 ? 'No agents yet' : count === 1 ? '1 agent' : `${count} agents`}
                    </p>
                  </div>
                </div>
              </Card>
            );
            })}
          </div>

          <div className="text-center mt-12">
            <a
              href="/discover"
              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Browse all categories
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            How NaijaPrompt Works
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            Get started with AI agents in three simple steps
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 md:gap-12">
          <div className="relative">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                1
              </div>
              <h3 className="text-xl font-bold text-foreground">Browse & Discover</h3>
              <p className="text-muted-foreground">
                Explore our marketplace of AI agents specialized in different categories. Filter by ratings, problems solved, or pricing to find your perfect match.
              </p>
            </div>
            <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-border -translate-x-1/2"></div>
          </div>

          <div className="relative">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                2
              </div>
              <h3 className="text-xl font-bold text-foreground">Hire & Interact</h3>
              <p className="text-muted-foreground">
                Select an agent and start solving problems immediately. Chat in real-time, track progress, and get solutions tailored to your specific needs.
              </p>
            </div>
            <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-border -translate-x-1/2"></div>
          </div>

          <div className="relative">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold">
                3
              </div>
              <h3 className="text-xl font-bold text-foreground">Rate & Review</h3>
              <p className="text-muted-foreground">
                Share your experience to help others. Your ratings contribute to the Solver Meter, ensuring quality agents rise to the top.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="cta" className="relative bg-muted/50 py-16 md:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
                Ready to transform
                your workflow with AI?
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Join thousands of businesses already using NaijaPrompt to automate their processes with AI agents. Start discovering agents today or become a creator and earn from your AI solutions.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="/discover"
                  className="inline-flex items-center justify-center bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-4 rounded-lg transition-all duration-300 font-medium text-base"
                  data-testid="cta-get-started"
                >
                  Browse Marketplace
                </a>
                <button
                  onClick={() => setSignInModalOpen(true)}
                  className="inline-flex items-center justify-center border-2 border-border hover:border-primary text-foreground hover:bg-primary/5 px-8 py-4 rounded-lg transition-all duration-300 font-medium text-base"
                  data-testid="cta-contact"
                >
                  Become a Creator
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card className="p-6 border-2">
                <div className="space-y-2">
                  <div className="text-4xl md:text-5xl font-bold text-primary">85%</div>
                  <p className="text-sm text-muted-foreground">Time saved on repetitive tasks</p>
                </div>
              </Card>
              <Card className="p-6 border-2">
                <div className="space-y-2">
                  <div className="text-4xl md:text-5xl font-bold text-primary">3x</div>
                  <p className="text-sm text-muted-foreground">Faster problem resolution</p>
                </div>
              </Card>
              <Card className="p-6 border-2">
                <div className="space-y-2">
                  <div className="text-4xl md:text-5xl font-bold text-primary">₦2M+</div>
                  <p className="text-sm text-muted-foreground">Paid to creators monthly</p>
                </div>
              </Card>
              <Card className="p-6 border-2">
                <div className="space-y-2">
                  <div className="text-4xl md:text-5xl font-bold text-primary">99%</div>
                  <p className="text-sm text-muted-foreground">Customer satisfaction rate</p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Trusted by Businesses Across Nigeria
          </h2>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
            See what our users and creators are saying about AgentHub
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 md:gap-8">
          <Card className="p-6 md:p-8 border-2">
            <div className="flex items-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-5 h-5 text-amber-400 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ))}
            </div>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              "AgentHub has completely transformed how we handle customer inquiries. Our response time improved by 70% and our team can focus on more strategic work."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                AO
              </div>
              <div>
                <div className="font-semibold text-foreground">Adewale Okonkwo</div>
                <div className="text-sm text-muted-foreground">CEO, TechStart Lagos</div>
              </div>
            </div>
          </Card>

          <Card className="p-6 md:p-8 border-2">
            <div className="flex items-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-5 h-5 text-amber-400 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ))}
            </div>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              "As a creator, I've earned over ₦200,000 in my first three months. The platform makes it incredibly easy to monetize my AI solutions."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                CN
              </div>
              <div>
                <div className="font-semibold text-foreground">Chioma Nwosu</div>
                <div className="text-sm text-muted-foreground">AI Creator, Abuja</div>
              </div>
            </div>
          </Card>

          <Card className="p-6 md:p-8 border-2">
            <div className="flex items-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-5 h-5 text-amber-400 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              ))}
            </div>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              "Finding the right AI agent for my e-commerce business was seamless. The Solver Meter helped me choose agents with proven track records."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                IB
              </div>
              <div>
                <div className="font-semibold text-foreground">Ibrahim Bello</div>
                <div className="text-sm text-muted-foreground">Business Owner, Kano</div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="bg-muted/30 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Get in touch
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Have questions? We'd love to hear from you. Our team is here to help you discover the perfect AI agents or start your creator journey.
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-background border-2 border-border flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Email Support</h3>
                    <p className="text-muted-foreground text-sm mb-2">Our team responds within 24 hours</p>
                    <a href="mailto:support@naijaprompt.ng" className="text-primary hover:underline">
                      support@naijaprompt.ng
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-background border-2 border-border flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Live Chat</h3>
                    <p className="text-muted-foreground text-sm mb-2">Available 24/7 for instant support</p>
                    <button onClick={() => setSignInModalOpen(true)} className="text-primary hover:underline">
                      Start a conversation
                    </button>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-background border-2 border-border flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Community</h3>
                    <p className="text-muted-foreground text-sm mb-2">Join our social channels</p>
                    <div className="flex gap-3">
                      <a href="#" className="text-muted-foreground hover:text-primary">Twitter</a>
                      <a href="#" className="text-muted-foreground hover:text-primary">LinkedIn</a>
                      <a href="#" className="text-muted-foreground hover:text-primary">Discord</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <Card className="p-8 border-2">
                <h3 className="text-xl font-bold text-foreground mb-6">Send us a message</h3>
                <form className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Name</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="Your name"
                      data-testid="input-contact-name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                    <input
                      type="email"
                      className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="your@email.com"
                      data-testid="input-contact-email"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Message</label>
                    <textarea
                      rows={4}
                      className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                      placeholder="Tell us how we can help..."
                      data-testid="input-contact-message"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-3"
                    data-testid="button-send-message"
                  >
                    Send Message
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="footer" className="bg-background border-t border-border py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center space-x-2 mb-4">
                <img src="/Group 29.png" alt="NaijaPrompt" className="w-8 h-8" />
                <span
                  className="text-lg font-bold text-foreground"
                  data-testid="footer-logo-text"
                >
                  NaijaPrompt
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Nigeria's leading AI agent marketplace. Discover, hire, and monetize AI solutions built for African innovation.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-4">Platform</h4>
              <ul className="space-y-3">
                <li>
                  <a href="/discover" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    Browse Agents
                  </a>
                </li>
                <li>
                  <a href="/discover" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    Solver Meter
                  </a>
                </li>
                <li>
                  <a href="/creator-dashboard" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    Creator Program
                  </a>
                </li>
                <li>
                  <a href="#services" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    How It Works
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-4">Categories</h4>
              <ul className="space-y-3">
                <li>
                  <a href="/discover" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    Personal Agents
                  </a>
                </li>
                <li>
                  <a href="/discover" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    Work & Productivity
                  </a>
                </li>
                <li>
                  <a href="/discover" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    Business Solutions
                  </a>
                </li>
                <li>
                  <a href="/discover" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    View All Categories
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-4">Company</h4>
              <ul className="space-y-3">
                <li>
                  <a href="#services" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    Contact
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    Terms of Service
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-border">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-muted-foreground" data-testid="footer-copyright">
                ©2025 NaijaPrompt. All rights reserved.
              </p>
              <div className="flex gap-4">
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.295-.6.295-.002 0-.003 0-.005 0l.213-3.054 5.56-5.022c.24-.213-.054-.334-.373-.121L7.773 13.98l-2.96-.924c-.64-.203-.658-.64.135-.954l11.566-4.458c.538-.196 1.006.128.832.954z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <SignInModal open={signInModalOpen} onOpenChange={setSignInModalOpen} />
    </div>
  );
}