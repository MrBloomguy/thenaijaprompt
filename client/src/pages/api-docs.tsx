import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Code, 
  Book, 
  Key, 
  Shield, 
  Zap, 
  Database,
  ExternalLink,
  Copy,
  CheckCircle,
  Globe,
  Settings
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function ApiDocs() {
  const { toast } = useToast();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const apiEndpoints = [
    {
      method: "GET",
      endpoint: "/api/agents",
      description: "Retrieve a list of available AI agents",
      params: ["category", "featured", "search", "limit", "offset", "sortBy"],
      response: "Array of agent objects with details, ratings, and pricing"
    },
    {
      method: "GET",
      endpoint: "/api/agents/:id",
      description: "Get detailed information about a specific agent",
      params: ["id"],
      response: "Agent object with full details, creator info, and statistics"
    },
    {
      method: "POST",
      endpoint: "/api/agents",
      description: "Create a new AI agent (requires authentication)",
      params: ["title", "description", "category", "pricePerHour", "imageUrl"],
      response: "Created agent object with generated ID"
    },
    {
      method: "GET",
      endpoint: "/api/auth/user",
      description: "Get current authenticated user information",
      params: [],
      response: "User object with profile, balance, and settings"
    },
    {
      method: "POST",
      endpoint: "/api/chat/:agentId/send",
      description: "Send a message to an AI agent",
      params: ["agentId", "message"],
      response: "Chat message object with agent response"
    },
    {
      method: "GET",
      endpoint: "/api/wallet/transactions",
      description: "Get user's wallet transaction history",
      params: ["limit", "offset"],
      response: "Array of transaction objects"
    }
  ];

  const codeExamples = {
    javascript: `// Initialize NaijaPrompt API client
const AgentHub = {
  baseURL: 'https://agenthub.ng/api',
  apiKey: 'your-api-key-here',
  
  // Get available agents
  async getAgents(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(\`\${this.baseURL}/agents?\${params}\`, {
      headers: {
        'Authorization': \`Bearer \${this.apiKey}\`,
        'Content-Type': 'application/json'
      }
    });
    return response.json();
  },
  
  // Send message to agent
  async chatWithAgent(agentId, message) {
    const response = await fetch(\`\${this.baseURL}/chat/\${agentId}/send\`, {
      method: 'POST',
      headers: {
        'Authorization': \`Bearer \${this.apiKey}\`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message })
    });
    return response.json();
  }
};

// Example usage
const agents = await AgentHub.getAgents({ category: 'personal', featured: true });
const response = await AgentHub.chatWithAgent('agent-id-123', 'Hello, can you help me?');`,

    python: `import requests
import json

class AgentHubAPI:
    def __init__(self, api_key):
        self.base_url = 'https://agenthub.ng/api'
        self.api_key = api_key
        self.headers = {
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json'
        }
    
    def get_agents(self, filters=None):
        """Get available agents with optional filters"""
        url = f'{self.base_url}/agents'
        response = requests.get(url, params=filters or {}, headers=self.headers)
        return response.json()
    
    def chat_with_agent(self, agent_id, message):
        """Send a message to an AI agent"""
        url = f'{self.base_url}/chat/{agent_id}/send'
        data = {'message': message}
        response = requests.post(url, json=data, headers=self.headers)
        return response.json()
    
    def create_agent(self, agent_data):
        """Create a new AI agent"""
        url = f'{self.base_url}/agents'
        response = requests.post(url, json=agent_data, headers=self.headers)
        return response.json()

# Example usage
api = AgentHubAPI('your-api-key-here')
agents = api.get_agents({'category': 'work', 'limit': 10})
response = api.chat_with_agent('agent-id-123', 'Help me with my project')`,

    curl: `# Get available agents
curl -X GET "https://agenthub.ng/api/agents?category=personal&featured=true" \\
  -H "Authorization: Bearer your-api-key-here" \\
  -H "Content-Type: application/json"

# Send message to agent
curl -X POST "https://agenthub.ng/api/chat/agent-id-123/send" \\
  -H "Authorization: Bearer your-api-key-here" \\
  -H "Content-Type: application/json" \\
  -d '{"message": "Hello, can you help me?"}'

# Create new agent
curl -X POST "https://agenthub.ng/api/agents" \\
  -H "Authorization: Bearer your-api-key-here" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Personal Assistant",
    "description": "AI assistant for daily tasks",
    "category": "personal",
    "pricePerHour": 500
  }'`
  };

  const copyToClipboard = (code: string, language: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(language);
    toast({
      title: "Code copied!",
      description: "The code example has been copied to your clipboard.",
    });
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const sdks = [
    {
      name: "JavaScript/Node.js SDK",
      description: "Full-featured SDK for JavaScript and Node.js applications",
      status: "Available",
      install: "npm install agenthub-js-sdk",
      docs: "https://docs.agenthub.ng/js-sdk"
    },
    {
      name: "Python SDK",
      description: "Python library for easy integration with AgentHub",
      status: "Available",
      install: "pip install agenthub-python",
      docs: "https://docs.agenthub.ng/python-sdk"
    },
    {
      name: "React Components",
      description: "Pre-built React components for quick integration",
      status: "Beta",
      install: "npm install @agenthub/react-components",
      docs: "https://docs.agenthub.ng/react"
    },
    {
      name: "Mobile SDKs",
      description: "Native SDKs for iOS and Android development",
      status: "Coming Soon",
      install: "Contact support for early access",
      docs: "#"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            API Documentation
          </h1>
          <p className="text-lg text-muted-foreground mb-6">
            Build powerful applications with the AgentHub API
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" data-testid="get-api-key">
              <Key className="h-4 w-4 mr-2" />
              Get API Key
            </Button>
            <Button size="lg" variant="outline" data-testid="view-postman">
              <ExternalLink className="h-4 w-4 mr-2" />
              View in Postman
            </Button>
          </div>
        </div>

        {/* Quick Start */}
        <div className="mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Quick Start
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">1</div>
                    <h3 className="font-semibold">Get API Key</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Sign up and generate your API key from the developer dashboard
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">2</div>
                    <h3 className="font-semibold">Make API Call</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Use our RESTful API with your favorite programming language
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">3</div>
                    <h3 className="font-semibold">Build & Scale</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Integrate AI agents into your applications and scale globally
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* API Endpoints */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">API Endpoints</h2>
          <div className="space-y-4">
            {apiEndpoints.map((endpoint, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4">
                    <div className="flex items-center gap-4 mb-2 lg:mb-0">
                      <Badge 
                        variant={endpoint.method === 'GET' ? 'secondary' : 'default'}
                        className={endpoint.method === 'GET' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}
                      >
                        {endpoint.method}
                      </Badge>
                      <code className="font-mono text-sm bg-muted px-2 py-1 rounded">
                        {endpoint.endpoint}
                      </code>
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm mb-3">{endpoint.description}</p>
                  {endpoint.params.length > 0 && (
                    <div className="mb-3">
                      <p className="text-sm font-medium mb-2">Parameters:</p>
                      <div className="flex flex-wrap gap-2">
                        {endpoint.params.map((param, paramIndex) => (
                          <Badge key={paramIndex} variant="outline" className="text-xs">
                            {param}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium mb-1">Response:</p>
                    <p className="text-xs text-muted-foreground">{endpoint.response}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Code Examples */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">Code Examples</h2>
          <Accordion type="single" collapsible className="space-y-4">
            {Object.entries(codeExamples).map(([language, code]) => (
              <AccordionItem key={language} value={language} className="border border-border rounded-lg">
                <AccordionTrigger className="px-6 hover:no-underline">
                  <div className="flex items-center gap-3">
                    <Code className="h-5 w-5" />
                    <span className="font-semibold capitalize">{language}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6">
                  <div className="relative">
                    <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                      <code>{code}</code>
                    </pre>
                    <Button
                      size="sm"
                      variant="outline"
                      className="absolute top-2 right-2"
                      onClick={() => copyToClipboard(code, language)}
                    >
                      {copiedCode === language ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* SDKs and Libraries */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">SDKs & Libraries</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sdks.map((sdk, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Book className="h-6 w-6 text-primary" />
                      <div>
                        <h3 className="font-semibold">{sdk.name}</h3>
                        <p className="text-sm text-muted-foreground">{sdk.description}</p>
                      </div>
                    </div>
                    <Badge 
                      variant={sdk.status === 'Available' ? 'default' : 
                               sdk.status === 'Beta' ? 'secondary' : 'outline'}
                    >
                      {sdk.status}
                    </Badge>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium mb-1">Installation:</p>
                      <code className="text-xs bg-muted p-2 rounded block">{sdk.install}</code>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={() => window.open(sdk.docs, '_blank')}
                      disabled={sdk.status === 'Coming Soon'}
                      data-testid={`sdk-docs-${index}`}
                    >
                      View Documentation
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Authentication & Security */}
        <div className="mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Authentication & Security
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold mb-3">API Key Authentication</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    All API requests require authentication using your API key in the Authorization header.
                  </p>
                  <div className="bg-muted p-3 rounded text-sm font-mono">
                    Authorization: Bearer YOUR_API_KEY
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-3">Rate Limits</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Free Plan:</span>
                      <span>1,000 requests/hour</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Pro Plan:</span>
                      <span>10,000 requests/hour</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Enterprise:</span>
                      <span>Custom limits</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Support */}
        <div className="bg-primary/5 border border-primary/10 rounded-lg p-8 text-center">
          <Settings className="h-12 w-12 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Need Help with Integration?
          </h2>
          <p className="text-muted-foreground mb-6">
            Our developer support team is here to help you integrate AgentHub into your applications.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button data-testid="contact-dev-support">
              Contact Developer Support
            </Button>
            <Button variant="outline" data-testid="join-discord">
              Join Developer Discord
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}