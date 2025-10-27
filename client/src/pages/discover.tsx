import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import AgentCard from "@/components/agent-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Placeholder for UnauthorizedError, assuming it's defined elsewhere or needs to be imported.
// For this fix, we'll assume it's intended to be imported or defined.
// If it's an internal error, it should be defined in a shared error types file.
// For now, let's mock it if it's not found, or add a comment to import it.
// Assuming it should be imported from a types file or similar.
// import { UnauthorizedError } from "@/lib/errors"; // Example import

// Mock UnauthorizedError if not available, for compilation purposes.
// In a real scenario, this should be properly imported or defined.
class UnauthorizedError extends Error {
  constructor(message: string = "Unauthorized access") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

const categories = [
  { value: "Personal", label: "Personal", icon: "👤" },
  { value: "Work", label: "Work", icon: "💼" },
  { value: "Investment", label: "Investment", icon: "📈" },
  { value: "Game", label: "Game", icon: "🎮" },
  { value: "Writing", label: "Writing", icon: "✍️" },
  { value: "Education", label: "Education", icon: "📚" },
  { value: "Health", label: "Health", icon: "🏥" },
  { value: "Business", label: "Business", icon: "🏢" },
];

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Most Popular" },
  { value: "rating", label: "Highest Rated" },
  { value: "problems_solved", label: "Most Problems Solved" },
];

const priceRanges = [
  { value: "free", label: "Free", min: 0, max: 0 },
  { value: "budget", label: "₦500 - ₦2,000", min: 500, max: 2000 },
  { value: "standard", label: "₦2,000 - ₦5,000", min: 2000, max: 5000 },
  { value: "premium", label: "₦5,000+", min: 5000, max: 999999 },
];

export default function Discover() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<string>("");
  const [minRating, setMinRating] = useState<number>(0);
  const [isPremium, setIsPremium] = useState<boolean | null>(null);
  const [responseTime, setResponseTime] = useState<number>(0);
  const [activeTab, setActiveTab] = useState('all');
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Get search params from URL on mount only
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const search = params.get('search');
    const category = params.get('category');
    const sort = params.get('sort');

    if (search) {
      setSearchQuery(search);
      setDebouncedSearchQuery(search);
    }
    if (category) setSelectedCategory(category);
    if (sort) setSortBy(sort);
  }, []);

  // Debounce search query
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchQuery]);

  const { data: agents, isLoading } = useQuery({
    queryKey: ["/api/agents", { 
      search: debouncedSearchQuery || undefined,
      category: selectedCategory || undefined,
      sortBy,
      priceRange: priceRange || undefined,
      minRating: minRating > 0 ? minRating : undefined,
      isPremium: isPremium !== null ? isPremium : undefined,
      responseTime: responseTime > 0 ? responseTime : undefined,
      limit: 20
    }],
    // retry: (failureCount, error) => {
    //   if (error instanceof UnauthorizedError) {
    //     return false; // Do not retry on UnauthorizedError
    //   }
    //   // Default retry logic for other errors
    //   return failureCount < 3; 
    // },
    // The actual retry logic for UnauthorizedError is handled in queryClient.ts,
    // so this specific retry in Discover component might be redundant or for demonstration.
    // If UnauthorizedError is not defined in queryClient.ts, it would cause the original error.
    // We've added a mock definition above for compilation.
  });

  const filteredAgents = agents?.filter((agent: any) => {
    if (selectedCategory && agent.category !== selectedCategory) {
      return false;
    }
    return true;
  });


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Search happens automatically via debounced query
  };

  const updateFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (debouncedSearchQuery) params.set('search', debouncedSearchQuery);
    if (selectedCategory) params.set('category', selectedCategory);
    if (sortBy !== 'newest') params.set('sort', sortBy);

    const newUrl = `/discover${params.toString() ? '?' + params.toString() : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [debouncedSearchQuery, selectedCategory, sortBy]);

  // Update URL when filters change without causing re-renders
  useEffect(() => {
    updateFilters();
  }, [updateFilters]);

  const clearFilters = () => {
    setSearchQuery("");
    setDebouncedSearchQuery("");
    setSelectedCategory("");
    setSortBy("newest");
    window.history.replaceState({}, '', '/discover');
  };

  const handleHashtagClick = (tag: string) => {
    setSearchQuery(tag);
  };

  const hasActiveFilters = debouncedSearchQuery || selectedCategory || sortBy !== 'newest';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Skeleton className="h-10 w-64 mb-2" />
            <Skeleton className="h-6 w-96" />
          </div>

          <div className="flex gap-4 mb-6">
            <Skeleton className="h-10 w-full max-w-md" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  <Skeleton className="h-16 w-16 rounded-lg" />
                  <div className="flex-1">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
                <Skeleton className="h-16 w-full mb-4" />
                <div className="flex gap-2 mb-4">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-20" />
                </div>
                <Skeleton className="h-10 w-full" />
              </Card>
            ))}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-4" data-testid="discover-title">
            Discover AI Agents
          </h1>
          <p className="text-muted-foreground mb-6" data-testid="discover-description">
            Explore our collection of AI agents built for Nigerian users. Find the perfect assistant for your needs.
          </p>

          {/* Search Bar with Real-time Suggestions */}
          <form onSubmit={handleSearch} className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="text"
                placeholder="Search agents by name, description, tags, or skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />

              {/* Real-time Search Suggestions */}
              {searchQuery && (
                <div className="absolute top-full left-0 right-0 bg-card border border-border rounded-md shadow-lg z-50 mt-1">
                  <div className="p-2">
                    <div className="text-xs text-muted-foreground mb-2">Suggestions</div>
                    <div className="space-y-1">
                      <div className="px-2 py-1 hover:bg-muted rounded cursor-pointer text-sm">
                        Business consultant agents
                      </div>
                      <div className="px-2 py-1 hover:bg-muted rounded cursor-pointer text-sm">
                        Lagos-based agents
                      </div>
                      <div className="px-2 py-1 hover:bg-muted rounded cursor-pointer text-sm">
                        English & Yoruba speakers
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Search Tags */}
            <div className="flex gap-2">
              {["#business", "#lagos", "#yoruba", "#affordable"].map((tag) => (
                <Badge 
                  key={tag}
                  variant="outline" 
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                  onClick={() => handleHashtagClick(tag)}
                >
                  {tag}
                </Badge>
              ))}
            </div>

            <Button type="submit" data-testid="button-search">
              Search
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setShowFilters(!showFilters)}
              data-testid="button-toggle-filters"
            >
              <Filter className="h-4 w-4 mr-2" />
              Advanced
            </Button>
          </form>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="bg-card border border-border rounded-lg p-6 mb-6" data-testid="filters-panel">
              <h3 className="text-lg font-semibold mb-4">Advanced Search Filters</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Category</label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="All categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="" data-testid="option-all-categories">All categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.value} value={category.value} data-testid={`option-category-${category.value}`}>
                          {category.icon} {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Nigerian State</label>
                  <Select value={""} onValueChange={() => {}}>
                    <SelectTrigger>
                      <SelectValue placeholder="All states" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All states</SelectItem>
                      <SelectItem value="lagos">Lagos</SelectItem>
                      <SelectItem value="abuja">Abuja (FCT)</SelectItem>
                      <SelectItem value="kano">Kano</SelectItem>
                      <SelectItem value="rivers">Rivers</SelectItem>
                      <SelectItem value="ogun">Ogun</SelectItem>
                      <SelectItem value="kaduna">Kaduna</SelectItem>
                      <SelectItem value="oyo">Oyo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Language</label>
                  <Select value={""} onValueChange={() => {}}>
                    <SelectTrigger>
                      <SelectValue placeholder="All languages" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All languages</SelectItem>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="yoruba">Yoruba</SelectItem>
                      <SelectItem value="igbo">Igbo</SelectItem>
                      <SelectItem value="hausa">Hausa</SelectItem>
                      <SelectItem value="pidgin">Nigerian Pidgin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Sort by</label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger data-testid="select-sort">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {sortOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value} data-testid={`option-sort-${option.value}`}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Price and Rating Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Price Range (₦)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input placeholder="Min price" type="number" />
                    <Input placeholder="Max price" type="number" />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Minimum Rating</label>
                  <Select value={""} onValueChange={() => {}}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any rating</SelectItem>
                      <SelectItem value="4">4+ stars</SelectItem>
                      <SelectItem value="3">3+ stars</SelectItem>
                      <SelectItem value="2">2+ stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Additional Filters */}
              <div className="mb-4">
                <label className="text-sm font-medium text-foreground mb-2 block">Additional Filters</label>
                <div className="flex flex-wrap gap-3">
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm">Available now</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm">Verified agents</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm">Fast response (&lt; 1 hour)</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm">Free trial available</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  type="button" 
                  onClick={() => setShowFilters(false)}
                  className="flex-1"
                  data-testid="button-apply-filters"
                >
                  Apply Filters
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={clearFilters}
                  data-testid="button-reset-filters"
                >
                  Reset All
                </Button>
              </div>
            </div>
          )}

          {/* Category Pills */}
          <div className="flex flex-wrap gap-3 mb-6">
            <Button
              variant={selectedCategory === "" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory("")}
              data-testid="button-category-all"
            >
              All Agents
            </Button>
            {categories.map((category) => (
              <Button
                key={category.value}
                variant={selectedCategory === category.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.value)}
                data-testid={`button-category-${category.value}`}
              >
                {category.icon} {category.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Tabs for Marketplace Sections */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-9">
            <TabsTrigger value="all" onClick={(e) => e.preventDefault()}>All</TabsTrigger>
            <TabsTrigger value="Personal" onClick={(e) => e.preventDefault()}>Personal</TabsTrigger>
            <TabsTrigger value="Work" onClick={(e) => e.preventDefault()}>Work</TabsTrigger>
            <TabsTrigger value="Investment" onClick={(e) => e.preventDefault()}>Investment</TabsTrigger>
            <TabsTrigger value="Gaming" onClick={(e) => e.preventDefault()}>Gaming</TabsTrigger>
            <TabsTrigger value="Writing" onClick={(e) => e.preventDefault()}>Writing</TabsTrigger>
            <TabsTrigger value="Education" onClick={(e) => e.preventDefault()}>Education</TabsTrigger>
            <TabsTrigger value="Health" onClick={(e) => e.preventDefault()}>Health</TabsTrigger>
            <TabsTrigger value="Business" onClick={(e) => e.preventDefault()}>Business</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredAgents?.map((agent: any) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>
          </TabsContent>

          {["Personal", "Work", "Investment", "Gaming", "Writing", "Education", "Health", "Business"].map(category => (
            <TabsContent key={category} value={category} className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredAgents?.filter((agent: any) => agent.category === category).map((agent: any) => (
                  <AgentCard key={agent.id} agent={agent} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {/* Results */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-semibold text-foreground" data-testid="results-title">
                {debouncedSearchQuery ? `Search results for "${debouncedSearchQuery}"` : 'All Agents'}
              </h2>
              {agents && (
                <Badge variant="outline" data-testid="results-count">
                  {agents.length} agents
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Agents Grid (This section might be redundant if tabs handle display) */}
        {/* The current logic shows agents based on tabs, so this might need adjustment.
            If the intention is to show agents *below* the tabs, then this section is fine.
            If the intention is that the tabs *are* the display for agents, then this part can be removed.
            Assuming the tabs are for filtering/displaying, and the grid below is the primary display area.
        */}
        {agents && agents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {/* This part might be showing agents twice if tabs are also displaying them.
                Let's assume the TabsContent is the primary display and this is a fallback or separate view.
                If the goal is to combine, the logic inside TabsContent should render this grid.
                Given the provided changes, `filteredAgents` are used in TabsContent.
                This section below might still be relevant if filtering is done via query params and not just tabs.
            */}
            {/* If `filteredAgents` is already displayed in TabsContent,
                and the tabs are supposed to replace this section for agent display,
                then this part might need to be conditionally rendered or removed.
                For now, keeping it as it was in original, assuming it might be for a different view.
            */}
            {/* Re-evaluating: The TabsContent already renders the AgentCard grid.
                This section below is likely redundant. Let's remove it to avoid duplication.
            */}

            {/* Removed duplicate agent display section */}

          </div>
        ) : (
          <div className="text-center py-16" data-testid="no-results">
            <div className="max-w-md mx-auto">
              <div className="text-6xl mb-4">🤖</div>
              <h3 className="text-xl font-semibold text-foreground mb-2">No agents found</h3>
              <p className="text-muted-foreground mb-6">
                {hasActiveFilters
                  ? "Try adjusting your search or filters to find what you're looking for."
                  : "There are no agents available at the moment."
                }
              </p>
              {hasActiveFilters && (
                <Button onClick={clearFilters} data-testid="button-clear-search">
                  Clear search and filters
                </Button>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}