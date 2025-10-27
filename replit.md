# Overview

NaijaPrompt is a marketplace platform for AI agents built specifically for Nigeria and the African AI workforce. The application allows users to discover, hire, and interact with AI agents across various categories like Personal, Work, Investment, Gaming, Writing, and more. The platform features a creator economy where users can build and monetize their own AI agents, complete with payment processing, referral systems, and comprehensive user management.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with React and TypeScript using Vite as the build tool. The application follows a component-based architecture with:

- **UI Framework**: Radix UI components with shadcn/ui for consistent design
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
The backend uses a Node.js Express server with TypeScript:

- **Framework**: Express.js with middleware for JSON parsing and request logging
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Custom Replit Auth integration with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL storage
- **API Design**: RESTful endpoints with structured error handling

## Database Design
PostgreSQL database with comprehensive schema including:

- **User Management**: Users table with profile information, wallet balance, and referral tracking
- **Agent System**: Agents table with categories, pricing, ratings, and creator relationships
- **Interaction Tracking**: Tables for sessions, reviews, upvotes, and chat messages
- **Financial System**: Wallet transactions and referral earning tracking
- **Notifications**: User notification system for platform events

## Authentication & Security
- **Replit Auth**: Integrated OpenID Connect authentication
- **Session Storage**: Secure session management with database persistence
- **Authorization**: Role-based access control for creators and users
- **CSRF Protection**: Built-in security measures for API endpoints

## Key Features
- **Agent Marketplace**: Browse, filter, and discover AI agents by category and performance
- **Creator Dashboard**: Tools for building, managing, and monetizing AI agents
- **Real-time Chat**: WebSocket-based communication system for agent interactions
- **Payment Processing**: Stripe integration for secure transactions
- **Referral System**: Multi-level referral tracking with automatic payouts
- **Solver Meter**: Leaderboard system tracking agent performance and problem-solving capabilities

# External Dependencies

## Database & Infrastructure
- **Neon Database**: PostgreSQL hosting with serverless connection pooling
- **Replit Deployment**: Platform-specific deployment and development tools

## Payment Processing
- **Stripe**: Payment gateway for handling transactions and subscriptions
- **Stripe React**: Frontend payment components integration

## Authentication
- **Replit Auth**: OAuth provider with OpenID Connect protocol
- **Passport.js**: Authentication middleware for session management

## Frontend Libraries
- **Radix UI**: Headless component library for accessible UI primitives
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form validation and submission handling
- **Wouter**: Lightweight routing solution
- **Tailwind CSS**: Utility-first CSS framework

## Development Tools
- **Vite**: Build tool with hot module replacement
- **TypeScript**: Type safety across the application
- **Drizzle Kit**: Database migration and schema management
- **ESBuild**: Fast JavaScript bundling for production builds