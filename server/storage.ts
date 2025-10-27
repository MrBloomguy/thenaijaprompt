import {
  users,
  agents,
  agentInteractions,
  agentReviews,
  agentSessions,
  referrals,
  walletTransactions,
  notifications,
  agentRequests,
  agentUpvotes,
  agentComments,
  type User,
  type UpsertUser,
  type Agent,
  type InsertAgent,
  type AgentInteraction,
  type AgentReview,
  type InsertAgentReview,
  type AgentSession,
  type InsertAgentSession,
  type Referral,
  type WalletTransaction,
  type InsertWalletTransaction,
  type Notification,
  type InsertNotification,
  type AgentRequest,
  type InsertAgentRequest,
  type AgentUpvote,
  type InsertAgentUpvote,
  type AgentComment,
  type InsertAgentComment,
} from "../shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, or, ilike, count, asc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Agent operations
  createAgent(agent: InsertAgent): Promise<Agent>;
  getAgent(id: string): Promise<Agent | undefined>;
  getAgents(filters?: {
    category?: string;
    featured?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
    sortBy?: 'newest' | 'rating' | 'problems_solved' | 'popular';
  }): Promise<Agent[]>;
  updateAgent(id: string, updates: Partial<InsertAgent>): Promise<Agent>;
  deleteAgent(id: string): Promise<void>;

  // Agent interactions
  toggleAgentInteraction(userId: string, agentId: string, type: 'like' | 'bookmark' | 'follow'): Promise<void>;
  getAgentInteractions(agentId: string): Promise<{ likes: number; bookmarks: number; follows: number }>;
  getUserAgentInteraction(userId: string, agentId: string, type: string): Promise<AgentInteraction | undefined>;

  // Reviews
  createAgentReview(review: InsertAgentReview): Promise<AgentReview>;
  getAgentReviews(agentId: string): Promise<AgentReview[]>;
  getAgentRating(agentId: string): Promise<{ rating: number; count: number }>;

  // Sessions
  createAgentSession(session: InsertAgentSession): Promise<AgentSession>;
  updateAgentSession(id: string, updates: Partial<InsertAgentSession>): Promise<AgentSession>;

  // Solver Meter
  getTopAgentsByProblemsSolved(limit?: number): Promise<Agent[]>;

  // Referrals
  processReferral(referrerCode: string, newUserId: string): Promise<void>;
  getUserReferrals(userId: string): Promise<Referral[]>;

  // Wallet System
  getWalletTransactions(userId: string): Promise<WalletTransaction[]>;
  addWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction>;

  // Notifications
  getNotifications(userId: string): Promise<Notification[]>;
  addNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(notificationId: string): Promise<void>;

  // Requests
  createAgentRequest(request: InsertAgentRequest): Promise<AgentRequest>;
  getAgentRequests(agentId: string): Promise<AgentRequest[]>;
  updateAgentRequest(requestId: string, status: string): Promise<AgentRequest>;

  // Upvotes
  addAgentUpvote(upvote: InsertAgentUpvote): Promise<AgentUpvote>;
  removeAgentUpvote(userId: string, agentId: string): Promise<void>;
  getAgentUpvotes(agentId: string): Promise<{ count: number }>;
  hasUserUpvoted(userId: string, agentId: string): Promise<boolean>;

  // Comments
  createAgentComment(comment: InsertAgentComment): Promise<AgentComment>;
  getAgentComments(agentId: string): Promise<AgentComment[]>;
  updateAgentComment(commentId: string, userId: string, content: string): Promise<AgentComment>;
  deleteAgentComment(commentId: string, userId: string): Promise<void>;

  // Creator dashboard
  getCreatorAgents(creatorId: string): Promise<Agent[]>;
  getCreatorStats(creatorId: string): Promise<{
    totalAgents: number;
    totalEarnings: string;
    totalProblemsSolved: number;
    activeClients?: number; // Added for active clients
  }>;

  // Helper methods
  getUserTransactions(userId: string): Promise<WalletTransaction[]>;
  getUserNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(notificationId: string, userId: string): Promise<void>;
  createAgentRequest(userId: string, agentId: string, message: string, scheduledAt?: Date, duration?: number): Promise<AgentRequest>;
  getUserRequests(userId: string): Promise<AgentRequest[]>;
  updateRequestStatus(requestId: string, status: string): Promise<void>;
  toggleUpvote(userId: string, agentId: string): Promise<{ upvoted: boolean; count: number }>;
  getUserUpvoted(userId: string, agentId: string): Promise<boolean>;
  getChatMessages(userId: string, agentId: string): Promise<any[]>;
  sendChatMessage(userId: string, agentId: string, message: string): Promise<any>;

  // Payment Methods
  createPaymentRecord(paymentData: {
    userId: string;
    agentId?: string;
    amount: string;
    currency: string;
    txRef: string;
    status: 'pending' | 'completed' | 'failed';
    sessionDuration?: number | null;
  }): Promise<WalletTransaction>;
  updatePaymentStatus(txRef: string, status: 'pending' | 'completed' | 'failed'): Promise<void>;
  getPaymentByTxRef(txRef: string): Promise<WalletTransaction | undefined>;

  // Virtual Account Methods
  storeVirtualAccount(accountData: {
    userId: string;
    accountNumber: string;
    accountName: string;
    bankName: string;
    reference: string;
  }): Promise<void>;
  getUserVirtualAccount(userId: string): Promise<{
    accountNumber: string | null;
    accountName: string | null;
    bankName: string | null;
  } | undefined>;

  // Agent Session Payment Status
  createAgentSession(sessionData: {
    userId: string;
    agentId: string;
    duration?: number | null;
    cost: string;
    paymentStatus: string;
  }): Promise<AgentSession>;

  // Mock agent removal
  removeMockAgents(): Promise<{ message: string }>;

  // Login tracking and rewards
  processLogin(userId: string): Promise<{ reward: number; streak: number; notification?: Notification }>;
  sendNotificationToUser(userId: string, notification: Notification): void;
}

export class DatabaseStorage implements IStorage {
  private seeded = false;

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(user: UpsertUser): Promise<User> {
    const [existingUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, user.id));

    if (existingUser) {
      const [updatedUser] = await db
        .update(users)
        .set({
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id))
        .returning();
      return updatedUser;
    } else {
      // Generate a unique referral code
      const referralCode = `REF${user.id.slice(-6).toUpperCase()}`;

      const [newUser] = await db
        .insert(users)
        .values({
          ...user,
          balance: "1000", // Welcome bonus in points
          referralCode,
        })
        .returning();

      // Process referral if a code was provided
      if (user.referredByCode) {
        await this.processReferral(user.referredByCode, newUser.id);
      }

      return newUser;
    }
  }

  async createAgent(agent: InsertAgent): Promise<Agent> {
    const [newAgent] = await db
      .insert(agents)
      .values(agent)
      .returning();
    return newAgent;
  }

  async getAgent(id: string): Promise<Agent | undefined> {
    const result = await db
      .select({
        id: agents.id,
        title: agents.title,
        description: agents.description,
        category: agents.category,
        pricePerHour: agents.pricePerHour,
        pricePerSession: agents.pricePerSession,
        imageUrl: agents.imageUrl,
        agentUrl: agents.agentUrl,
        screenshots: agents.screenshots,
        isActive: agents.isActive,
        isFeatured: agents.isFeatured,
        createdAt: agents.createdAt,
        updatedAt: agents.updatedAt,
        creatorId: agents.creatorId,
        problemsSolved: agents.problemsSolved,
        weeklyProblemsSolved: agents.weeklyProblemsSolved,
        responseTime: agents.responseTime,
        totalEarnings: agents.totalEarnings,
        isPremium: agents.isPremium,
        creator: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(agents)
      .leftJoin(users, eq(agents.creatorId, users.id))
      .where(eq(agents.id, id))
      .limit(1);

    return result[0] || undefined;
  }

  async getAgents(options: {
    category?: string;
    featured?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
    sortBy?: 'newest' | 'rating' | 'problems_solved' | 'popular';
  } = {}) {
    try {
      let query = db
        .select({
          id: agents.id,
          title: agents.title,
          description: agents.description,
          category: agents.category,
          pricePerHour: agents.pricePerHour,
          pricePerSession: agents.pricePerSession,
          imageUrl: agents.imageUrl,
          agentUrl: agents.agentUrl,
          isActive: agents.isActive,
          isFeatured: agents.isFeatured,
          createdAt: agents.createdAt,
          creatorId: agents.creatorId,
          problemsSolved: agents.problemsSolved,
          weeklyProblemsSolved: agents.weeklyProblemsSolved,
          responseTime: agents.responseTime,
          creator: {
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName,
            profileImageUrl: users.profileImageUrl,
          },
        })
        .from(agents)
        .leftJoin(users, eq(agents.creatorId, users.id));

      // Add filters
      const conditions = [];

      if (options.category) {
        conditions.push(eq(agents.category, options.category));
      }

      if (options.featured !== undefined) {
        conditions.push(eq(agents.isFeatured, options.featured));
      }

      if (options.search) {
        const searchTerm = `%${options.search.toLowerCase()}%`;
        conditions.push(
          or(
            sql`LOWER(${agents.title}) LIKE ${searchTerm}`,
            sql`LOWER(${agents.description}) LIKE ${searchTerm}`,
            sql`LOWER(${agents.category}) LIKE ${searchTerm}`
          )
        );
      }

      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }

      // Add sorting
      switch (options.sortBy) {
        case 'rating':
          query = query.orderBy(desc(agents.problemsSolved));
          break;
        case 'problems_solved':
          query = query.orderBy(desc(agents.problemsSolved));
          break;
        case 'popular':
          query = query.orderBy(desc(agents.weeklyProblemsSolved));
          break;
        case 'newest':
        default:
          query = query.orderBy(desc(agents.createdAt));
          break;
      }

      // Add pagination
      if (options.limit) {
        query = query.limit(options.limit);
      }

      if (options.offset) {
        query = query.offset(options.offset);
      }

      const result = await query;

      return result.map(row => ({
        id: row.id,
        title: row.title,
        description: row.description,
        category: row.category,
        pricePerHour: row.pricePerHour,
        pricePerSession: row.pricePerSession,
        imageUrl: row.imageUrl,
        agentUrl: row.agentUrl,
        isActive: row.isActive,
        isFeatured: row.isFeatured,
        createdAt: row.createdAt,
        creatorId: row.creatorId,
        problemsSolved: row.problemsSolved,
        weeklyProblemsSolved: row.weeklyProblemsSolved,
        responseTime: row.responseTime,
        creator: row.creator,
      }));
    } catch (error) {
      console.error("Error fetching agents:", error);
      return [];
    }
  }

  async updateAgent(id: string, updates: Partial<InsertAgent>): Promise<Agent> {
    const [agent] = await db
      .update(agents)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(agents.id, id))
      .returning();
    return agent;
  }

  async deleteAgent(id: string): Promise<void> {
    await db.delete(agents).where(eq(agents.id, id));
  }

  async toggleAgentInteraction(userId: string, agentId: string, type: 'like' | 'bookmark' | 'follow'): Promise<void> {
    const existing = await db
      .select()
      .from(agentInteractions)
      .where(
        and(
          eq(agentInteractions.userId, userId),
          eq(agentInteractions.agentId, agentId),
          eq(agentInteractions.type, type)
        )
      );

    if (existing.length > 0) {
      await db
        .delete(agentInteractions)
        .where(eq(agentInteractions.id, existing[0].id));
    } else {
      await db
        .insert(agentInteractions)
        .values({ userId, agentId, type });
    }
  }

  async getAgentInteractions(agentId: string): Promise<{ likes: number; bookmarks: number; follows: number }> {
    const results = await db
      .select({
        type: agentInteractions.type,
        count: count(),
      })
      .from(agentInteractions)
      .where(eq(agentInteractions.agentId, agentId))
      .groupBy(agentInteractions.type);

    const interactions = { likes: 0, bookmarks: 0, follows: 0 };
    results.forEach(result => {
      if (result.type === 'like') interactions.likes = result.count;
      if (result.type === 'bookmark') interactions.bookmarks = result.count;
      if (result.type === 'follow') interactions.follows = result.count;
    });

    return interactions;
  }

  async getUserAgentInteraction(userId: string, agentId: string, type: string): Promise<AgentInteraction | undefined> {
    const [interaction] = await db
      .select()
      .from(agentInteractions)
      .where(
        and(
          eq(agentInteractions.userId, userId),
          eq(agentInteractions.agentId, agentId),
          eq(agentInteractions.type, type)
        )
      );
    return interaction;
  }

  async createAgentReview(review: InsertAgentReview): Promise<AgentReview> {
    const [newReview] = await db
      .insert(agentReviews)
      .values(review)
      .returning();
    return newReview;
  }

  async getAgentReviews(agentId: string): Promise<AgentReview[]> {
    return await db
      .select()
      .from(agentReviews)
      .where(eq(agentReviews.agentId, agentId))
      .orderBy(desc(agentReviews.createdAt));
  }

  async getAgentRating(agentId: string): Promise<{ rating: number; count: number }> {
    const result = await db
      .select({
        avgRating: sql<number>`avg(${agentReviews.rating})`,
        count: count(),
      })
      .from(agentReviews)
      .where(eq(agentReviews.agentId, agentId));

    return {
      rating: result[0]?.avgRating || 0,
      count: result[0]?.count || 0,
    };
  }

  async createAgentSession(session: InsertAgentSession): Promise<AgentSession> {
    const [newSession] = await db
      .insert(agentSessions)
      .values(session)
      .returning();
    return newSession;
  }

  async updateAgentSession(id: string, updates: Partial<InsertAgentSession>): Promise<AgentSession> {
    const [session] = await db
      .update(agentSessions)
      .set(updates)
      .where(eq(agentSessions.id, id))
      .returning();
    return session;
  }

  async getTopAgentsByProblemsSolved(limit: number = 10): Promise<Agent[]> {
    try {
      const result = await db
        .select({
          id: agents.id,
          title: agents.title,
          description: agents.description,
          category: agents.category,
          pricePerHour: agents.pricePerHour,
          pricePerSession: agents.pricePerSession,
          problemsSolved: agents.problemsSolved,
          weeklyProblemsSolved: agents.weeklyProblemsSolved,
          responseTime: agents.responseTime,
          creator: {
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName,
            profileImageUrl: users.profileImageUrl,
          },
        })
        .from(agents)
        .leftJoin(users, eq(agents.creatorId, users.id))
        .where(eq(agents.isActive, true))
        .orderBy(desc(agents.problemsSolved))
        .limit(limit);

      return result;
    } catch (error) {
      console.error("Error fetching top agents:", error);
      return [];
    }
  }

  async processReferral(referrerCode: string, newUserId: string): Promise<void> {
    const [referrer] = await db
      .select()
      .from(users)
      .where(eq(users.referralCode, referrerCode));

    if (referrer) {
      // Create referral record
      const [referralRecord] = await db.insert(referrals).values({
        referrerId: referrer.id,
        referredUserId: newUserId,
        bonus: "500",
        status: "paid",
      }).returning();

      // Add bonus to referrer
      await db
        .update(users)
        .set({
          balance: sql`${users.balance} + 500`,
        })
        .where(eq(users.id, referrer.id));

      // Add signup bonus to new user
      await db
        .update(users)
        .set({
          balance: sql`${users.balance} + 1000`,
          referredBy: referrer.id,
        })
        .where(eq(users.id, newUserId));

      // Create wallet transactions for tracking
      await this.addWalletTransaction({
        userId: referrer.id,
        type: "bonus",
        amount: "500",
        status: "completed",
        description: "Referral bonus",
        reference: `REF-${referralRecord.id}`,
      });

      await this.addWalletTransaction({
        userId: newUserId,
        type: "bonus",
        amount: "1000",
        status: "completed",
        description: "Welcome bonus",
        reference: `WELCOME-${newUserId}`,
      });

      // Send notifications
      await this.addNotification({
        userId: referrer.id,
        type: "referral",
        title: "Referral Bonus Earned!",
        message: "You earned ₦500 for referring a new user.",
        isRead: false,
      });

      await this.addNotification({
        userId: newUserId,
        type: "referral",
        title: "Welcome Bonus!",
        message: "You received ₦1,000 welcome bonus for joining AgentHub.",
        isRead: false,
      });
    } else {
      // Just add signup bonus
      await db
        .update(users)
        .set({
          balance: sql`${users.balance} + 1000`,
        })
        .where(eq(users.id, newUserId));

      await this.addWalletTransaction({
        userId: newUserId,
        type: "bonus",
        amount: "1000",
        status: "completed",
        description: "Welcome bonus",
        reference: `WELCOME-${newUserId}`,
      });

      await this.addNotification({
        userId: newUserId,
        type: "referral",
        title: "Welcome Bonus!",
        message: "You received ₦1,000 welcome bonus for joining AgentHub.",
        isRead: false,
      });
    }
  }

  async getUserReferrals(userId: string): Promise<Referral[]> {
    const referralsArray = await db
      .select()
      .from(referrals)
      .where(eq(referrals.referrerId, userId))
      .orderBy(desc(referrals.createdAt));

    // Fix for "referrals?.reduce is not a function"
    // Ensure referrals is always an array, even if the DB query returns null or undefined
    const validReferrals = referralsArray || [];

    // The original code had a reduce here, which might be causing the error if referrals is not an array.
    // For now, returning the array directly. If a specific calculation is needed, it should be done carefully.
    return validReferrals;
  }

  async getWalletTransactions(userId: string): Promise<WalletTransaction[]> {
    return await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.userId, userId))
      .orderBy(desc(walletTransactions.createdAt));
  }

  async addWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction> {
    const [newTransaction] = await db
      .insert(walletTransactions)
      .values(transaction)
      .returning();
    return newTransaction;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async addNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    
    // Automatically send real-time notification via WebSocket
    this.sendNotificationToUser(notification.userId, newNotification);
    
    return newNotification;
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, notificationId));
  }

  async createAgentRequest(request: InsertAgentRequest): Promise<AgentRequest> {
    const [newRequest] = await db
      .insert(agentRequests)
      .values(request)
      .returning();
    return newRequest;
  }

  async getAgentRequests(agentId: string): Promise<AgentRequest[]> {
    return await db
      .select()
      .from(agentRequests)
      .where(eq(agentRequests.agentId, agentId))
      .orderBy(asc(agentRequests.createdAt));
  }

  async updateAgentRequest(requestId: string, status: string): Promise<AgentRequest> {
    const [updatedRequest] = await db
      .update(agentRequests)
      .set({ status })
      .where(eq(agentRequests.id, requestId))
      .returning();
    return updatedRequest;
  }

  async addAgentUpvote(upvote: InsertAgentUpvote): Promise<AgentUpvote> {
    const [newUpvote] = await db
      .insert(agentUpvotes)
      .values(upvote)
      .returning();
    return newUpvote;
  }

  async removeAgentUpvote(userId: string, agentId: string): Promise<void> {
    await db
      .delete(agentUpvotes)
      .where(and(eq(agentUpvotes.userId, userId), eq(agentUpvotes.agentId, agentId)));
  }

  async getAgentUpvotes(agentId: string): Promise<{ count: number }> {
    const result = await db
      .select({ count: count() })
      .from(agentUpvotes)
      .where(eq(agentUpvotes.agentId, agentId));
    return { count: result[0]?.count || 0 };
  }

  async hasUserUpvoted(userId: string, agentId: string): Promise<boolean> {
    const [upvote] = await db
      .select()
      .from(agentUpvotes)
      .where(and(eq(agentUpvotes.userId, userId), eq(agentUpvotes.agentId, agentId)));
    return !!upvote;
  }

  async getUserUpvoted(userId: string, agentId: string): Promise<boolean> {
    return this.hasUserUpvoted(userId, agentId);
  }

  // Comment methods
  async createAgentComment(comment: InsertAgentComment): Promise<AgentComment> {
    const [newComment] = await db
      .insert(agentComments)
      .values(comment)
      .returning();
    return newComment;
  }

  async getAgentComments(agentId: string): Promise<AgentComment[]> {
    return await db
      .select({
        id: agentComments.id,
        userId: agentComments.userId,
        agentId: agentComments.agentId,
        content: agentComments.content,
        parentId: agentComments.parentId,
        createdAt: agentComments.createdAt,
        updatedAt: agentComments.updatedAt,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(agentComments)
      .leftJoin(users, eq(agentComments.userId, users.id))
      .where(eq(agentComments.agentId, agentId))
      .orderBy(desc(agentComments.createdAt));
  }

  async updateAgentComment(commentId: string, userId: string, content: string): Promise<AgentComment> {
    const [updatedComment] = await db
      .update(agentComments)
      .set({
        content,
        updatedAt: new Date()
      })
      .where(
        and(
          eq(agentComments.id, commentId),
          eq(agentComments.userId, userId)
        )
      )
      .returning();
    return updatedComment;
  }

  async deleteAgentComment(commentId: string, userId: string): Promise<void> {
    await db
      .delete(agentComments)
      .where(
        and(
          eq(agentComments.id, commentId),
          eq(agentComments.userId, userId)
        )
      );
  }

  async getCreatorAgents(creatorId: string): Promise<Agent[]> {
    return await db
      .select()
      .from(agents)
      .where(eq(agents.creatorId, creatorId))
      .orderBy(desc(agents.createdAt));
  }

  async getCreatorStats(creatorId: string): Promise<{
    totalAgents: number;
    totalEarnings: string;
    totalProblemsSolved: number;
    activeClients?: number; // Added for active clients
  }> {
    const agentStats = await db
      .select({
        totalAgents: count(),
        totalEarnings: sql<string>`sum(${agents.totalEarnings})`,
        totalProblemsSolved: sql<number>`sum(${agents.problemsSolved})`,
      })
      .from(agents)
      .where(eq(agents.creatorId, creatorId));

    // Get unique clients count (mock for now)
    const activeClients = Math.floor(Math.random() * 50) + 10; // Mock active clients

    return {
      totalAgents: agentStats[0]?.totalAgents || 0,
      totalEarnings: agentStats[0]?.totalEarnings || '0.00',
      totalProblemsSolved: agentStats[0]?.totalProblemsSolved || 0,
      activeClients: activeClients,
    };
  }

  async getUserTransactions(userId: string): Promise<WalletTransaction[]> {
    return this.getWalletTransactions(userId);
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return this.getNotifications(userId);
  }

  async markNotificationAsRead(notificationId: string, userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ read: true })
      .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));
  }

  async createAgentRequest(userId: string, agentId: string, message: string, scheduledAt?: Date, duration?: number): Promise<AgentRequest> {
    const requestData: InsertAgentRequest = {
      userId,
      agentId,
      message,
      scheduledAt,
      duration,
      status: 'pending'
    };

    const [newRequest] = await db
      .insert(agentRequests)
      .values(requestData)
      .returning();
    return newRequest;
  }

  async getUserRequests(userId: string): Promise<AgentRequest[]> {
    return await db
      .select()
      .from(agentRequests)
      .where(eq(agentRequests.userId, userId))
      .orderBy(desc(agentRequests.createdAt));
  }

  async updateRequestStatus(requestId: string, status: string): Promise<void> {
    await db
      .update(agentRequests)
      .set({ status })
      .where(eq(agentRequests.id, requestId));
  }

  async toggleUpvote(userId: string, agentId: string): Promise<{ upvoted: boolean; count: number }> {
    const hasUpvoted = await this.hasUserUpvoted(userId, agentId);

    if (hasUpvoted) {
      await this.removeAgentUpvote(userId, agentId);
    } else {
      await this.addAgentUpvote({ userId, agentId });
    }

    const count = await this.getAgentUpvotes(agentId);
    return { upvoted: !hasUpvoted, count: count.count };
  }

  async getChatMessages(userId: string, agentId: string): Promise<any[]> {
    // Mock implementation - would need chat messages table
    return [];
  }

  async sendChatMessage(userId: string, agentId: string, message: string): Promise<any> {
    // Mock implementation - would need chat messages table
    return { id: Date.now().toString(), userId, agentId, message, createdAt: new Date() };
  }

  // Payment Methods
  async createPaymentRecord(paymentData: {
    userId: string;
    agentId?: string;
    amount: string;
    currency: string;
    txRef: string;
    status: 'pending' | 'completed' | 'failed';
    sessionDuration?: number | null;
  }) {
    const [payment] = await db
      .insert(walletTransactions)
      .values({
        userId: paymentData.userId,
        type: 'payment',
        amount: paymentData.amount,
        status: paymentData.status,
        description: paymentData.agentId ? 'Agent session payment' : 'Wallet deposit',
        reference: paymentData.txRef,
      })
      .returning();

    return payment;
  }

  async updatePaymentStatus(txRef: string, status: 'pending' | 'completed' | 'failed') {
    await db
      .update(walletTransactions)
      .set({ status })
      .where(eq(walletTransactions.reference, txRef));
  }

  async getPaymentByTxRef(txRef: string) {
    const [payment] = await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.reference, txRef))
      .limit(1);

    return payment;
  }

  // Virtual Account Methods
  async storeVirtualAccount(accountData: {
    userId: string;
    accountNumber: string;
    accountName: string;
    bankName: string;
    reference: string;
  }) {
    // For now, we'll store this in a simple way
    // In production, you might want a dedicated virtual_accounts table
    await db
      .update(users)
      .set({
        // Store as JSON in a metadata field or create dedicated columns
        virtualAccountNumber: accountData.accountNumber,
        virtualAccountName: accountData.accountName,
        virtualBankName: accountData.bankName,
      })
      .where(eq(users.id, accountData.userId));
  }

  async getUserVirtualAccount(userId: string) {
    const [user] = await db
      .select({
        accountNumber: users.virtualAccountNumber,
        accountName: users.virtualAccountName,
        bankName: users.virtualBankName,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    return user;
  }

  // Agent Session Payment Status
  async createAgentSession(sessionData: {
    userId: string;
    agentId: string;
    duration?: number | null;
    cost: string;
    paymentStatus: string;
  }) {
    const [session] = await db
      .insert(agentSessions)
      .values({
        userId: sessionData.userId,
        agentId: sessionData.agentId,
        duration: sessionData.duration,
        cost: sessionData.cost,
        status: 'active', // Assuming 'active' is the default status for a new session
      })
      .returning();

    return session;
  }

  async removeMockAgents(): Promise<{ message: string }> {
    try {
      // First, let's see what agents exist
      const allAgents = await db.select().from(agents);
      console.log("All agents before cleanup:", allAgents.map(a => ({ id: a.id, title: a.title, creatorId: a.creatorId })));

      // Remove agents with mock characteristics (broader criteria)
      const result = await db
        .delete(agents)
        .where(
          or(
            // Mock IDs
            sql`${agents.id} LIKE 'mock-%'`,
            // Mock creators
            sql`${agents.creatorId} LIKE 'mock-%'`,
            // Known mock titles
            sql`${agents.title} IN ('Lagos Business Assistant', 'Naija Recipe Chef', 'Investment Advisor NG', 'Study Buddy NG', 'Fitness Coach Naija', 'Legal Advisor Nigeria', 'Tech Support NG')`,
            // Generic/test data patterns
            sql`${agents.description} LIKE '%test%' OR ${agents.description} LIKE '%mock%' OR ${agents.description} LIKE '%sample%'`,
            // Agents with placeholder URLs
            sql`${agents.agentUrl} LIKE '%example.com%' OR ${agents.agentUrl} LIKE '%placeholder%'`,
            // Agents with very old creation dates (if they were seeded)
            sql`${agents.createdAt} < '2024-01-01'`
          )
        )
        .returning();

      console.log("Removed agents:", result.length);
      console.log("Mock agents removed successfully");

      return { message: `Mock agents removed successfully. Removed ${result.length} agents.` };
    } catch (error) {
      console.error("Error removing mock agents:", error);
      return { message: "Failed to clean mock data: " + (error as Error).message };
    }
  }

  async processLogin(userId: string): Promise<{ reward: number; streak: number; notification?: Notification }> {
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    
    if (!user) {
      throw new Error('User not found');
    }

    const now = new Date();
    const lastLogin = user.lastLoginAt ? new Date(user.lastLoginAt) : null;
    const lastReward = user.lastRewardDate ? new Date(user.lastRewardDate) : null;

    // Calculate if this is a consecutive day login
    let newStreak = user.loginStreak || 0;
    let reward = 0;

    // Check if last login was yesterday
    const isConsecutiveDay = lastLogin && this.isYesterday(lastLogin, now);
    const isToday = lastLogin && this.isToday(lastLogin, now);

    // Don't process if already logged in today
    if (!isToday) {
      if (isConsecutiveDay) {
        newStreak += 1;
      } else if (lastLogin) {
        newStreak = 1;
      } else {
        newStreak = 1;
      }

      // Check if user should get daily reward
      const shouldGetReward = !lastReward || !this.isToday(lastReward, now);

      if (shouldGetReward) {
        // Calculate reward based on streak
        reward = this.calculateLoginReward(newStreak);
        
        // Update user with new login data and reward
        await db
          .update(users)
          .set({
            lastLoginAt: now,
            loginStreak: newStreak,
            lastRewardDate: now,
            totalLogins: sql`${users.totalLogins} + 1`,
            balance: sql`${users.balance} + ${reward}`,
            updatedAt: now,
          })
          .where(eq(users.id, userId));

        // Create wallet transaction
        await this.addWalletTransaction({
          userId,
          type: 'bonus',
          amount: reward.toString(),
          status: 'completed',
          description: `Daily login reward (${newStreak} day streak)`,
          reference: `LOGIN-${Date.now()}`,
        });

        // Create notification
        const notification = await this.addNotification({
          userId,
          type: 'system',
          title: '🎉 Daily Login Reward!',
          message: `Welcome back! You earned ₦${reward} for logging in${newStreak > 1 ? ` (${newStreak} day streak!)` : ''}`,
          isRead: false,
        });

        // Send real-time notification
        this.sendNotificationToUser(userId, notification);

        return { reward, streak: newStreak, notification };
      } else {
        // Just update login time
        await db
          .update(users)
          .set({
            lastLoginAt: now,
            totalLogins: sql`${users.totalLogins} + 1`,
            updatedAt: now,
          })
          .where(eq(users.id, userId));
      }
    }

    return { reward: 0, streak: newStreak };
  }

  sendNotificationToUser(userId: string, notification: Notification): void {
    // Import at the top to avoid circular dependency
    const { sendNotificationToUser: sendWs } = require('./websocket');
    sendWs(userId, notification);
  }

  private isToday(date: Date, now: Date): boolean {
    return date.getDate() === now.getDate() &&
           date.getMonth() === now.getMonth() &&
           date.getFullYear() === now.getFullYear();
  }

  private isYesterday(date: Date, now: Date): boolean {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    
    return date.getDate() === yesterday.getDate() &&
           date.getMonth() === yesterday.getMonth() &&
           date.getFullYear() === yesterday.getFullYear();
  }

  private calculateLoginReward(streak: number): number {
    // Base reward of 50 points
    const baseReward = 50;
    
    // Bonus for streaks (up to 7 days)
    const streakBonus = Math.min(streak - 1, 6) * 10;
    
    // Special bonus for 7+ day streak
    const specialBonus = streak >= 7 ? 100 : 0;
    
    return baseReward + streakBonus + specialBonus;
  }
}

export const storage = new DatabaseStorage();