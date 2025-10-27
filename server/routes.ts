import express, { Request, Response, Express } from 'express';
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, requireAuth } from "./supabaseAuth";
import { insertAgentSchema, insertAgentReviewSchema, insertAgentCommentSchema, users, agents, agentInteractions, agentReviews, agentComments, agentUpvotes, agentRequests, notifications, admins, adminActions, pinnedAgents, walletTransactions, agentSessions } from "@shared/schema";
import { upload, processImage, getFileUrl } from "./upload";
import { sendNotificationToUser } from "./websocket";
import { analyticsService } from "./analytics";
import { flutterwaveService } from "./flutterwave";
import { db } from "./db";
import { eq, and, desc, or, sql } from "drizzle-orm";
import path from "path";
import { z } from "zod";
import crypto from "crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// JWT secret for admin tokens - generate random secret if not provided
const JWT_SECRET = process.env.JWT_SECRET || (() => {
  const secret = crypto.randomBytes(64).toString('hex');
  console.warn('WARNING: JWT_SECRET not set in environment. Generated temporary secret. Set JWT_SECRET in production for persistent sessions.');
  return secret;
})();

// Admin token middleware (for password-based admin auth)
const requireAdminToken = async (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized - No admin token' });
    }

    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      // Verify admin still exists in database
      const [admin] = await db
        .select()
        .from(admins)
        .where(eq(admins.id, decoded.adminId))
        .limit(1);

      if (!admin) {
        return res.status(401).json({ message: 'Admin not found' });
      }

      // Get user data
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, admin.userId))
        .limit(1);

      req.admin = admin;
      req.user = user;
      next();
    } catch (jwtError) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  } catch (error) {
    console.error('Admin token middleware error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Original admin middleware (for Supabase-based auth)
const requireAdmin = async (req: any, res: any, next: any) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Check if user email is the admin email
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, req.user.id))
      .limit(1);

    if (user.length === 0 || user[0].email !== 'bloombetgaming@gmail.com') {
      return res.status(403).json({ message: "Admin access required" });
    }

    // Get or create admin record
    let admin = await db
      .select()
      .from(admins)
      .where(eq(admins.userId, req.user.id))
      .limit(1);

    if (admin.length === 0) {
      // Auto-create admin record for the authorized email
      const newAdmin = await db.insert(admins).values({
        id: crypto.randomUUID(),
        userId: req.user.id,
        email: user[0].email || '',
        password: '',
        role: 'super_admin',
        permissions: null,
        createdBy: null,
      }).returning();
      admin = newAdmin;
    }

    req.admin = admin[0];
    next();
  } catch (error) {
    console.error("Admin middleware error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve static files from uploads directory
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Agent routes
  app.get('/api/agents', async (req, res) => {
    try {
      const { category, featured, search, limit, offset, sortBy } = req.query;
      const agents = await storage.getAgents({
        category: category as string,
        featured: featured === 'true',
        search: search as string,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
        sortBy: sortBy as 'newest' | 'rating' | 'problems_solved' | 'popular',
      });
      res.json(agents);
    } catch (error) {
      console.error("Error fetching agents:", error);
      res.status(500).json({ message: "Failed to fetch agents" });
    }
  });

  app.get('/api/agents/:id', async (req, res) => {
    try {
      const agent = await storage.getAgent(req.params.id);
      if (!agent) {
        return res.status(404).json({ message: "Agent not found" });
      }
      res.json(agent);
    } catch (error) {
      console.error("Error fetching agent:", error);
      res.status(500).json({ message: "Failed to fetch agent" });
    }
  });

  app.post('/api/agents', requireAuth, async (req: any, res) => {
    try {
      const validatedData = insertAgentSchema.parse({
        ...req.body,
        creatorId: req.user.id,
      });
      const agent = await storage.createAgent(validatedData);

      // Create notification for successful agent creation (non-blocking)
      try {
        await storage.addNotification({
          userId: req.user.id,
          title: "Agent Created Successfully!",
          message: `Your agent "${agent.title}" has been created and is now live in the marketplace.`,
          type: "agent_created",
          relatedId: agent.id,
          isRead: false,
        });
      } catch (notificationError) {
        console.error("Error sending notification:", notificationError);
        // Continue with success response even if notification fails
      }

      res.status(201).json(agent);
    } catch (error) {
      console.error("Error creating agent:", error);
      res.status(500).json({ message: "Failed to create agent" });
    }
  });

  app.put('/api/agents/:id', requireAuth, async (req: any, res) => {
    try {
      const agent = await storage.getAgent(req.params.id);
      if (!agent || agent.creatorId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const updates = insertAgentSchema.partial().parse(req.body);
      const updatedAgent = await storage.updateAgent(req.params.id, updates);

      // Create notification for successful agent update (non-blocking)
      try {
        await storage.addNotification({
          userId: req.user.id,
          title: "Agent Updated Successfully!",
          message: `Your agent "${updatedAgent.title}" has been updated and changes are now live.`,
          type: "agent_updated",
          relatedId: updatedAgent.id,
          isRead: false,
        });
      } catch (notificationError) {
        console.error("Error sending notification:", notificationError);
        // Continue with success response even if notification fails
      }

      res.json(updatedAgent);
    } catch (error) {
      console.error("Error updating agent:", error);
      res.status(500).json({ message: "Failed to update agent" });
    }
  });

  app.delete('/api/agents/:id', requireAuth, async (req: any, res) => {
    try {
      const agent = await storage.getAgent(req.params.id);
      if (!agent || agent.creatorId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      await storage.deleteAgent(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting agent:", error);
      res.status(500).json({ message: "Failed to delete agent" });
    }
  });

  // Agent interaction routes
  app.post("/api/agents/:id/interact", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { type } = req.body;
      const userId = req.user!.id;

      if (!["like", "bookmark", "follow"].includes(type)) {
        return res.status(400).json({ error: "Invalid interaction type" });
      }

      // Check if interaction already exists
      const existingInteraction = await db
        .select()
        .from(agentInteractions)
        .where(
          and(
            eq(agentInteractions.agentId, id),
            eq(agentInteractions.userId, userId),
            eq(agentInteractions.type, type)
          )
        )
        .limit(1);

      if (existingInteraction.length > 0) {
        // Remove interaction if it exists
        await db
          .delete(agentInteractions)
          .where(
            and(
              eq(agentInteractions.agentId, id),
              eq(agentInteractions.userId, userId),
              eq(agentInteractions.type, type)
            )
          );
      } else {
        // Add new interaction
        await db.insert(agentInteractions).values({
          id: crypto.randomUUID(),
          agentId: id,
          userId,
          type,
          createdAt: new Date(),
        });

        // Send notification to agent creator
        const agent = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
        if (agent[0] && agent[0].creatorId !== userId) {
          await storage.addNotification({
            userId: agent[0].creatorId,
            type: "agent_interaction",
            title: `Agent ${type}d`,
            message: `Someone ${type}d your agent "${agent[0].title}"`,
            relatedId: id,
            isRead: false,
          });
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error updating interaction:", error);
      res.status(500).json({ error: "Failed to update interaction" });
    }
  });

  app.get("/api/agents/:id/interactions", async (req, res) => {
    try {
      const { id } = req.params;

      const interactions = await db
        .select()
        .from(agentInteractions)
        .where(eq(agentInteractions.agentId, id));

      const likes = interactions.filter(i => i.type === "like").length;
      const bookmarks = interactions.filter(i => i.type === "bookmark").length;
      const follows = interactions.filter(i => i.type === "follow").length;

      res.json({ likes, bookmarks, follows });
    } catch (error) {
      console.error("Error fetching interactions:", error);
      res.status(500).json({ error: "Failed to fetch interactions" });
    }
  });

  // Reviews
  app.get('/api/agents/:id/rating', async (req, res) => {
    try {
      const { id } = req.params;

      const reviews = await db
        .select()
        .from(agentReviews)
        .where(eq(agentReviews.agentId, id));

      if (reviews.length === 0) {
        return res.json({ rating: 0, count: 0, averageRating: 0 });
      }

      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / reviews.length;

      res.json({
        rating: averageRating,
        count: reviews.length,
        averageRating
      });
    } catch (error) {
      console.error("Error fetching rating:", error);
      res.status(500).json({ error: "Failed to fetch rating" });
    }
  });

  app.post("/api/agents/:id/reviews", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { rating, review } = req.body;
      const userId = req.user!.id;

      if (!rating || !review || rating < 1 || rating > 5) {
        return res.status(400).json({ error: "Invalid rating or review" });
      }

      // Check if user already reviewed this agent
      const existingReview = await db
        .select()
        .from(agentReviews)
        .where(
          and(
            eq(agentReviews.agentId, id),
            eq(agentReviews.userId, userId)
          )
        )
        .limit(1);

      if (existingReview.length > 0) {
        return res.status(400).json({ error: "You have already reviewed this agent" });
      }

      const reviewId = crypto.randomUUID();
      await db.insert(agentReviews).values({
        id: reviewId,
        agentId: id,
        userId,
        rating,
        content: review,
        createdAt: new Date(),
      });

      // Send notification to agent creator
      const agent = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
      if (agent[0] && agent[0].creatorId !== userId) {
        await storage.addNotification({
          userId: agent[0].creatorId,
          type: "agent_review",
          title: "New Review",
          message: `Someone reviewed your agent "${agent[0].title}" with ${rating} stars`,
          relatedId: reviewId,
          isRead: false,
        });
      }

      res.status(201).json({ success: true });
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  app.get('/api/agents/:id/reviews', async (req, res) => {
    try {
      const { id } = req.params;

      const reviews = await db
        .select({
          id: agentReviews.id,
          rating: agentReviews.rating,
          content: agentReviews.content,
          createdAt: agentReviews.createdAt,
          user: {
            id: users.id,
            displayName: users.displayName,
            profileImageUrl: users.profileImageUrl,
          }
        })
        .from(agentReviews)
        .leftJoin(users, eq(agentReviews.userId, users.id))
        .where(eq(agentReviews.agentId, id))
        .orderBy(desc(agentReviews.createdAt));

      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  // Solver Meter
  app.get('/api/solver-meter', async (req, res) => {
    try {
      const { limit } = req.query;
      const limitNumber = limit && typeof limit === 'string' ? parseInt(limit) : 10;
      const topAgents = await storage.getTopAgentsByProblemsSolved(limitNumber);
      res.json(topAgents);
    } catch (error) {
      console.error("Error fetching solver meter:", error);
      res.status(500).json({ message: "Failed to fetch solver meter data" });
    }
  });

  // Creator dashboard
  app.get('/api/creator/agents', requireAuth, async (req: any, res) => {
    try {
      const agents = await storage.getCreatorAgents(req.user.id);
      res.json(agents);
    } catch (error) {
      console.error("Error fetching creator agents:", error);
      res.status(500).json({ message: "Failed to fetch creator agents" });
    }
  });

  app.get('/api/creator/stats', requireAuth, async (req: any, res) => {
    try {
      const stats = await storage.getCreatorStats(req.user.id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching creator stats:", error);
      res.status(500).json({ message: "Failed to fetch creator stats" });
    }
  });

  // Referral processing
  app.post('/api/referrals/process', requireAuth, async (req: any, res) => {
    try {
      const { referrerCode } = req.body;
      if (referrerCode) {
        await storage.processReferral(referrerCode, req.user.id);
      }
      res.json({ message: "Referral processed successfully" });
    } catch (error) {
      console.error("Error processing referral:", error);
      res.status(500).json({ message: "Failed to process referral" });
    }
  });

  app.get('/api/referrals', requireAuth, async (req: any, res) => {
    try {
      const referrals = await storage.getUserReferrals(req.user.id);
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ message: "Failed to fetch referrals" });
    }
  });

  // Search endpoint
  app.get('/api/search', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({ message: "Search query required" });
      }

      const agents = await storage.getAgents({
        search: q as string,
        limit: 20,
      });
      res.json(agents);
    } catch (error) {
      console.error("Error searching:", error);
      res.status(500).json({ message: "Failed to search" });
    }
  });

  // Wallet endpoints
  app.get('/api/wallet/transactions', requireAuth, async (req: any, res) => {
    try {
      const transactions = await storage.getUserTransactions(req.user.id);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post('/api/wallet/deposit', requireAuth, async (req: any, res) => {
    try {
      const { amount, reference } = req.body;
      await storage.addWalletTransaction(
        req.user.id,
        "deposit",
        amount,
        "Wallet deposit",
        reference
      );
      res.json({ message: "Deposit successful" });
    } catch (error) {
      console.error("Error processing deposit:", error);
      res.status(500).json({ message: "Failed to process deposit" });
    }
  });

  // Notification routes
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const userId = req.user!.id;

      const userNotifications = await db
        .select()
        .from(notifications)
        .where(eq(notifications.userId, userId))
        .orderBy(desc(notifications.createdAt))
        .limit(50);

      res.json(userNotifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.put("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      // Verify notification belongs to user
      const notification = await db
        .select()
        .from(notifications)
        .where(eq(notifications.id, id))
        .limit(1);

      if (notification.length === 0 || notification[0].userId !== userId) {
        return res.status(404).json({ error: "Notification not found" });
      }

      await db
        .update(notifications)
        .set({ read: true })
        .where(eq(notifications.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ error: "Failed to mark notification as read" });
    }
  });

  app.put("/api/notifications/read-all", requireAuth, async (req, res) => {
    try {
      const userId = req.user!.id;

      await db
        .update(notifications)
        .set({ read: true })
        .where(eq(notifications.userId, userId));

      res.json({ success: true });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ error: "Failed to mark all notifications as read" });
    }
  });


  // Agent requests
  app.post('/api/agents/:id/request', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { message } = req.body;
      const userId = req.user!.id;

      if (!message || message.trim().length === 0) {
        return res.status(400).json({ error: "Message is required" });
      }

      const requestId = crypto.randomUUID();
      await db.insert(agentRequests).values({
        id: requestId,
        agentId: id,
        userId,
        message: message.trim(),
        status: "pending",
        createdAt: new Date(),
      });

      // Send notification to agent creator
      const agent = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
      if (agent[0]) {
        await storage.addNotification({
          userId: agent[0].creatorId,
          type: "agent_request",
          title: "New Agent Request",
          message: `Someone wants to work with your agent "${agent[0].title}"`,
          relatedId: requestId,
          isRead: false,
        });
      }

      res.json({ success: true, requestId });
    } catch (error) {
      console.error("Error creating request:", error);
      res.status(500).json({ error: "Failed to create request" });
    }
  });

  app.get('/api/requests', requireAuth, async (req: any, res) => {
    try {
      const requests = await storage.getUserRequests(req.user.id);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching requests:", error);
      res.status(500).json({ message: "Failed to fetch requests" });
    }
  });

  app.put('/api/requests/:id/status', requireAuth, async (req: any, res) => {
    try {
      const { status } = req.body;
      await storage.updateRequestStatus(req.params.id, status);
      res.json({ message: "Request status updated" });
    } catch (error) {
      console.error("Error updating request status:", error);
      res.status(500).json({ message: "Failed to update request status" });
    }
  });

  // Upvotes
  app.post('/api/agents/:id/upvote', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      // Check if user already upvoted
      const existingUpvote = await db
        .select()
        .from(agentUpvotes)
        .where(
          and(
            eq(agentUpvotes.agentId, id),
            eq(agentUpvotes.userId, userId)
          )
        )
        .limit(1);

      if (existingUpvote.length > 0) {
        // Remove upvote
        await db
          .delete(agentUpvotes)
          .where(
            and(
              eq(agentUpvotes.agentId, id),
              eq(agentUpvotes.userId, userId)
            )
          );
      } else {
        // Add upvote
        await db.insert(agentUpvotes).values({
          id: crypto.randomUUID(),
          agentId: id,
          userId,
          createdAt: new Date(),
        });

        // Send notification to agent creator
        const agent = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
        if (agent[0] && agent[0].creatorId !== userId) {
          await storage.addNotification({
            userId: agent[0].creatorId,
            type: "agent_upvote",
            title: "Agent Upvoted",
            message: `Someone upvoted your agent "${agent[0].title}"`,
            relatedId: id,
            isRead: false,
          });
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error toggling upvote:", error);
      res.status(500).json({ error: "Failed to toggle upvote" });
    }
  });

  app.get('/api/agents/:id/upvotes', async (req, res) => {
    try {
      const { id } = req.params;

      const upvotes = await db
        .select()
        .from(agentUpvotes)
        .where(eq(agentUpvotes.agentId, id));

      res.json({ count: upvotes.length });
    } catch (error) {
      console.error("Error fetching upvotes:", error);
      res.status(500).json({ error: "Failed to fetch upvotes" });
    }
  });

  app.get('/api/agents/:id/upvoted', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      const upvote = await db
        .select()
        .from(agentUpvotes)
        .where(
          and(
            eq(agentUpvotes.agentId, id),
            eq(agentUpvotes.userId, userId)
          )
        )
        .limit(1);

      res.json({ upvoted: upvote.length > 0 });
    } catch (error) {
      console.error("Error checking upvote status:", error);
      res.status(500).json({ error: "Failed to check upvote status" });
    }
  });

  // Comments
  app.post('/api/agents/:id/comments', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { content } = req.body;
      const userId = req.user!.id;

      if (!content || content.trim().length === 0) {
        return res.status(400).json({ error: "Comment content is required" });
      }

      const commentId = crypto.randomUUID();
      await db.insert(agentComments).values({
        id: commentId,
        agentId: id,
        userId,
        content: content.trim(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Send notification to agent creator
      const agent = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
      if (agent[0] && agent[0].creatorId !== userId) {
        await storage.addNotification({
          userId: agent[0].creatorId,
          type: "agent_comment",
          title: "New Comment",
          message: `Someone commented on your agent "${agent[0].title}"`,
          relatedId: commentId,
          isRead: false,
        });
      }

      res.status(201).json({ success: true, commentId });
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  app.get('/api/agents/:id/comments', async (req, res) => {
    try {
      const { id } = req.params;

      const comments = await db
        .select({
          id: agentComments.id,
          content: agentComments.content,
          createdAt: agentComments.createdAt,
          updatedAt: agentComments.updatedAt,
          userId: agentComments.userId,
          user: {
            id: users.id,
            firstName: users.firstName,
            profileImageUrl: users.profileImageUrl,
          }
        })
        .from(agentComments)
        .leftJoin(users, eq(agentComments.userId, users.id))
        .where(eq(agentComments.agentId, id))
        .orderBy(desc(agentComments.createdAt));

      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.put('/api/comments/:id', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { content } = req.body;
      const userId = req.user!.id;

      if (!content || content.trim().length === 0) {
        return res.status(400).json({ error: "Comment content is required" });
      }

      // Check if user owns the comment
      const comment = await db
        .select()
        .from(agentComments)
        .where(eq(agentComments.id, id))
        .limit(1);

      if (comment.length === 0) {
        return res.status(404).json({ error: "Comment not found" });
      }

      if (comment[0].userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      await db
        .update(agentComments)
        .set({
          content: content.trim(),
          updatedAt: new Date(),
        })
        .where(eq(agentComments.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error("Error updating comment:", error);
      res.status(500).json({ error: "Failed to update comment" });
    }
  });

  app.delete('/api/comments/:id', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user!.id;

      // Check if user owns the comment
      const comment = await db
        .select()
        .from(agentComments)
        .where(eq(agentComments.id, id))
        .limit(1);

      if (comment.length === 0) {
        return res.status(404).json({ error: "Comment not found" });
      }

      if (comment[0].userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      await db.delete(agentComments).where(eq(agentComments.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });

  // User profile endpoints
  app.get('/api/user/stats', requireAuth, async (req: any, res) => {
    try {
      const stats = {
        activeSessions: 0,
        totalSpent: '0.00',
        agentsUsed: 0,
        messagesSent: 0
      };
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  app.put('/api/user/update', requireAuth, async (req: any, res) => {
    try {
      const { firstName, lastName } = req.body;

      if (!firstName || !lastName) {
        return res.status(400).json({ message: "First name and last name are required" });
      }

      await db
        .update(users)
        .set({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          updatedAt: new Date()
        })
        .where(eq(users.id, req.user.id));

      const updatedUser = await storage.getUser(req.user.id);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  app.get('/api/user/recent-activity', requireAuth, async (req: any, res) => {
    try {
      const activities = [];
      res.json(activities);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      res.status(500).json({ message: "Failed to fetch recent activity" });
    }
  });

  // ============================================
  // ADMIN ROUTES
  // ============================================

  // Check if user is admin
  app.get('/api/admin/check', requireAuth, async (req: any, res) => {
    try {
      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, req.user.id))
        .limit(1);

      const isAdmin = user.length > 0 && user[0].email === 'bloombetgaming@gmail.com';

      if (isAdmin) {
        let admin = await db
          .select()
          .from(admins)
          .where(eq(admins.userId, req.user.id))
          .limit(1);

        if (admin.length === 0) {
          // Auto-create admin record
          const newAdmin = await db.insert(admins).values({
            id: crypto.randomUUID(),
            userId: req.user.id,
            role: 'super_admin',
            permissions: null,
            createdBy: null,
          }).returning();
          admin = newAdmin;
        }

        res.json({ isAdmin: true, admin: admin[0] });
      } else {
        res.json({ isAdmin: false, admin: null });
      }
    } catch (error) {
      console.error("Error checking admin status:", error);
      res.status(500).json({ message: "Failed to check admin status" });
    }
  });

  // Get admin dashboard stats
  app.get('/api/admin/stats', requireAdminToken, async (req: any, res) => {
    try {
      const [totalUsers] = await db.select({ count: sql<number>`count(*)` }).from(users);
      const [totalAgents] = await db.select({ count: sql<number>`count(*)` }).from(agents);
      const [totalRevenue] = await db.select({ total: sql<string>`sum(${agentSessions.cost})` }).from(agentSessions).where(eq(agentSessions.paymentStatus, 'paid'));
      const [totalProblems] = await db.select({ count: sql<number>`sum(${agents.problemsSolved})` }).from(agents);

      res.json({
        totalUsers: totalUsers.count,
        totalAgents: totalAgents.count,
        totalRevenue: totalRevenue.total || '0.00',
        totalProblemsSolved: totalProblems.count || 0,
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  // List all users
  app.get('/api/admin/users', requireAdminToken, async (req: any, res) => {
    try {
      const { limit, offset, search } = req.query;
      
      let query = db.select().from(users);
      
      if (search) {
        query = query.where(
          or(
            sql`${users.firstName} ILIKE ${`%${search}%`}`,
            sql`${users.lastName} ILIKE ${`%${search}%`}`,
            sql`${users.email} ILIKE ${`%${search}%`}`
          )
        );
      }
      
      const allUsers = await query
        .orderBy(desc(users.createdAt))
        .limit(limit ? parseInt(limit as string) : 50)
        .offset(offset ? parseInt(offset as string) : 0);

      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Delete user
  app.delete('/api/admin/users/:id', requireAdminToken, async (req: any, res) => {
    try {
      await db.delete(users).where(eq(users.id, req.params.id));
      
      // Log admin action
      await db.insert(adminActions).values({
        id: crypto.randomUUID(),
        adminId: req.admin.id,
        action: 'delete_user',
        targetType: 'user',
        targetId: req.params.id,
        details: JSON.stringify({ deletedBy: req.user.id }),
      });

      res.json({ message: "User deleted successfully" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  // List all agents with filters
  app.get('/api/admin/agents', requireAdminToken, async (req: any, res) => {
    try {
      const { limit, offset, status } = req.query;
      
      let query = db.select().from(agents);
      
      if (status === 'active') {
        query = query.where(eq(agents.isActive, true));
      } else if (status === 'inactive') {
        query = query.where(eq(agents.isActive, false));
      }
      
      const allAgents = await query
        .orderBy(desc(agents.createdAt))
        .limit(limit ? parseInt(limit as string) : 50)
        .offset(offset ? parseInt(offset as string) : 0);

      res.json(allAgents);
    } catch (error) {
      console.error("Error fetching agents:", error);
      res.status(500).json({ message: "Failed to fetch agents" });
    }
  });

  // Delist agent (set inactive)
  app.put('/api/admin/agents/:id/delist', requireAdminToken, async (req: any, res) => {
    try {
      await db
        .update(agents)
        .set({ isActive: false })
        .where(eq(agents.id, req.params.id));
      
      await db.insert(adminActions).values({
        id: crypto.randomUUID(),
        adminId: req.admin.id,
        action: 'delist_agent',
        targetType: 'agent',
        targetId: req.params.id,
        details: JSON.stringify({ reason: req.body.reason || 'Admin action' }),
      });

      res.json({ message: "Agent delisted successfully" });
    } catch (error) {
      console.error("Error delisting agent:", error);
      res.status(500).json({ message: "Failed to delist agent" });
    }
  });

  // List agent (set active)
  app.put('/api/admin/agents/:id/list', requireAdminToken, async (req: any, res) => {
    try {
      await db
        .update(agents)
        .set({ isActive: true })
        .where(eq(agents.id, req.params.id));
      
      await db.insert(adminActions).values({
        id: crypto.randomUUID(),
        adminId: req.admin.id,
        action: 'list_agent',
        targetType: 'agent',
        targetId: req.params.id,
      });

      res.json({ message: "Agent listed successfully" });
    } catch (error) {
      console.error("Error listing agent:", error);
      res.status(500).json({ message: "Failed to list agent" });
    }
  });

  // Delete agent
  app.delete('/api/admin/agents/:id', requireAdminToken, async (req: any, res) => {
    try {
      await db.delete(agents).where(eq(agents.id, req.params.id));
      
      await db.insert(adminActions).values({
        id: crypto.randomUUID(),
        adminId: req.admin.id,
        action: 'delete_agent',
        targetType: 'agent',
        targetId: req.params.id,
      });

      res.json({ message: "Agent deleted successfully" });
    } catch (error) {
      console.error("Error deleting agent:", error);
      res.status(500).json({ message: "Failed to delete agent" });
    }
  });

  // Get creator earnings
  app.get('/api/admin/earnings', requireAdminToken, async (req: any, res) => {
    try {
      const earnings = await db
        .select({
          userId: users.id,
          name: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
          email: users.email,
          totalEarnings: sql<string>`COALESCE(SUM(${agents.totalEarnings}), '0.00')`,
          totalAgents: sql<number>`COUNT(${agents.id})`,
        })
        .from(users)
        .leftJoin(agents, eq(users.id, agents.creatorId))
        .groupBy(users.id)
        .orderBy(sql`SUM(${agents.totalEarnings}) DESC NULLS LAST`);

      res.json(earnings);
    } catch (error) {
      console.error("Error fetching earnings:", error);
      res.status(500).json({ message: "Failed to fetch earnings" });
    }
  });

  // Get solved problems
  app.get('/api/admin/problems', requireAdminToken, async (req: any, res) => {
    try {
      const problems = await db
        .select({
          id: agentSessions.id,
          agentId: agents.id,
          agentTitle: agents.title,
          userId: users.id,
          userName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
          problemSolved: agentSessions.problemSolved,
          cost: agentSessions.cost,
          createdAt: agentSessions.createdAt,
        })
        .from(agentSessions)
        .leftJoin(agents, eq(agentSessions.agentId, agents.id))
        .leftJoin(users, eq(agentSessions.userId, users.id))
        .orderBy(desc(agentSessions.createdAt))
        .limit(100);

      res.json(problems);
    } catch (error) {
      console.error("Error fetching problems:", error);
      res.status(500).json({ message: "Failed to fetch problems" });
    }
  });

  // Send points to user
  app.post('/api/admin/users/:id/points', requireAdminToken, async (req: any, res) => {
    try {
      const { points, reason } = req.body;
      
      // Update user points (separate from balance)
      await db
        .update(users)
        .set({
          points: sql`${users.points} + ${points}`,
        })
        .where(eq(users.id, req.params.id));

      // Create notification for the user
      await storage.addNotification({
        userId: req.params.id,
        type: 'system',
        title: '🎁 Points Awarded!',
        message: `You received ${points} points from admin. ${reason ? `Reason: ${reason}` : ''}`,
        isRead: false,
      });

      await db.insert(adminActions).values({
        id: crypto.randomUUID(),
        adminId: req.admin.id,
        action: 'award_points',
        targetType: 'user',
        targetId: req.params.id,
        details: JSON.stringify({ points, reason }),
      });

      res.json({ message: "Points awarded successfully" });
    } catch (error) {
      console.error("Error awarding points:", error);
      res.status(500).json({ message: "Failed to award points" });
    }
  });

  // Send notification to all users
  app.post('/api/admin/notifications/broadcast', requireAdminToken, async (req: any, res) => {
    try {
      const { title, message, type } = req.body;
      
      const allUsers = await db.select({ id: users.id }).from(users);
      
      // Send notification to all users using the storage method
      for (const user of allUsers) {
        await storage.addNotification({
          userId: user.id,
          type: type || 'system',
          title,
          message,
          isRead: false,
        });
      }

      await db.insert(adminActions).values({
        id: crypto.randomUUID(),
        adminId: req.admin.id,
        action: 'broadcast_notification',
        targetType: 'all_users',
        details: JSON.stringify({ title, message }),
      });

      res.json({ message: `Notification sent to ${allUsers.length} users` });
    } catch (error) {
      console.error("Error broadcasting notification:", error);
      res.status(500).json({ message: "Failed to broadcast notification" });
    }
  });

  // Pin agent to frontpage
  app.post('/api/admin/agents/:id/pin', requireAdminToken, async (req: any, res) => {
    try {
      const { position } = req.body;
      
      // Remove existing pin at this position
      await db.delete(pinnedAgents).where(eq(pinnedAgents.position, position));
      
      await db.insert(pinnedAgents).values({
        id: crypto.randomUUID(),
        agentId: req.params.id,
        position,
        pinnedBy: req.admin.id,
      });

      await db.insert(adminActions).values({
        id: crypto.randomUUID(),
        adminId: req.admin.id,
        action: 'pin_agent',
        targetType: 'agent',
        targetId: req.params.id,
        details: JSON.stringify({ position }),
      });

      res.json({ message: "Agent pinned successfully" });
    } catch (error) {
      console.error("Error pinning agent:", error);
      res.status(500).json({ message: "Failed to pin agent" });
    }
  });

  // Unpin agent
  app.delete('/api/admin/agents/:id/pin', requireAdminToken, async (req: any, res) => {
    try {
      await db.delete(pinnedAgents).where(eq(pinnedAgents.agentId, req.params.id));

      await db.insert(adminActions).values({
        id: crypto.randomUUID(),
        adminId: req.admin.id,
        action: 'unpin_agent',
        targetType: 'agent',
        targetId: req.params.id,
      });

      res.json({ message: "Agent unpinned successfully" });
    } catch (error) {
      console.error("Error unpinning agent:", error);
      res.status(500).json({ message: "Failed to unpin agent" });
    }
  });

  // Get pinned agents
  app.get('/api/admin/pinned-agents', requireAdminToken, async (req: any, res) => {
    try {
      const pinned = await db
        .select({
          id: pinnedAgents.id,
          position: pinnedAgents.position,
          agent: agents,
          createdAt: pinnedAgents.createdAt,
        })
        .from(pinnedAgents)
        .leftJoin(agents, eq(pinnedAgents.agentId, agents.id))
        .orderBy(pinnedAgents.position);

      res.json(pinned);
    } catch (error) {
      console.error("Error fetching pinned agents:", error);
      res.status(500).json({ message: "Failed to fetch pinned agents" });
    }
  });

  // Add new admin
  app.post('/api/admin/admins', requireAdminToken, async (req: any, res) => {
    try {
      const { userId, role, permissions } = req.body;
      
      // Check if user exists
      const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (user.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if already admin
      const existing = await db.select().from(admins).where(eq(admins.userId, userId)).limit(1);
      if (existing.length > 0) {
        return res.status(400).json({ message: "User is already an admin" });
      }

      await db.insert(admins).values({
        id: crypto.randomUUID(),
        userId,
        role: role || 'admin',
        permissions: permissions ? JSON.stringify(permissions) : null,
        createdBy: req.admin.id,
      });

      await db.insert(adminActions).values({
        id: crypto.randomUUID(),
        adminId: req.admin.id,
        action: 'add_admin',
        targetType: 'user',
        targetId: userId,
        details: JSON.stringify({ role }),
      });

      res.json({ message: "Admin added successfully" });
    } catch (error) {
      console.error("Error adding admin:", error);
      res.status(500).json({ message: "Failed to add admin" });
    }
  });

  // List all admins
  app.get('/api/admin/admins', requireAdminToken, async (req: any, res) => {
    try {
      const allAdmins = await db
        .select({
          id: admins.id,
          userId: admins.userId,
          role: admins.role,
          permissions: admins.permissions,
          createdAt: admins.createdAt,
          user: {
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName,
            email: users.email,
          },
        })
        .from(admins)
        .leftJoin(users, eq(admins.userId, users.id))
        .orderBy(desc(admins.createdAt));

      res.json(allAdmins);
    } catch (error) {
      console.error("Error fetching admins:", error);
      res.status(500).json({ message: "Failed to fetch admins" });
    }
  });

  // Remove admin
  app.delete('/api/admin/admins/:id', requireAdminToken, async (req: any, res) => {
    try {
      await db.delete(admins).where(eq(admins.id, req.params.id));

      await db.insert(adminActions).values({
        id: crypto.randomUUID(),
        adminId: req.admin.id,
        action: 'remove_admin',
        targetType: 'admin',
        targetId: req.params.id,
      });

      res.json({ message: "Admin removed successfully" });
    } catch (error) {
      console.error("Error removing admin:", error);
      res.status(500).json({ message: "Failed to remove admin" });
    }
  });

  // Get admin action logs
  app.get('/api/admin/logs', requireAdminToken, async (req: any, res) => {
    try {
      const logs = await db
        .select({
          id: adminActions.id,
          action: adminActions.action,
          targetType: adminActions.targetType,
          targetId: adminActions.targetId,
          details: adminActions.details,
          createdAt: adminActions.createdAt,
          admin: {
            id: admins.id,
            userId: admins.userId,
            user: {
              firstName: users.firstName,
              lastName: users.lastName,
            },
          },
        })
        .from(adminActions)
        .leftJoin(admins, eq(adminActions.adminId, admins.id))
        .leftJoin(users, eq(admins.userId, users.id))
        .orderBy(desc(adminActions.createdAt))
        .limit(100);

      res.json(logs);
    } catch (error) {
      console.error("Error fetching logs:", error);
      res.status(500).json({ message: "Failed to fetch logs" });
    }
  });


        // File upload endpoints
  app.post('/api/upload/avatar', requireAuth, upload.single('avatar'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const processedPath = await processImage(req.file.path, { width: 200, height: 200 });
      const filename = path.basename(processedPath);
      const fileUrl = getFileUrl(filename);

      // Update user profile with new avatar
      await db
        .update(users)
        .set({ profileImageUrl: fileUrl })
        .where(eq(users.id, req.user.id));

      res.json({ url: fileUrl });
    } catch (error) {
      console.error("Error uploading avatar:", error);
      res.status(500).json({ message: "Failed to upload avatar" });
    }
  });

  app.post('/api/upload/agent-image', requireAuth, upload.single('image'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const processedPath = await processImage(req.file.path, { width: 400, height: 300 });
      const filename = path.basename(processedPath);
      const fileUrl = getFileUrl(filename);

      res.json({ url: fileUrl });
    } catch (error) {
      console.error("Error uploading agent image:", error);
      res.status(500).json({ message: "Failed to upload agent image" });
    }
  });

  // Chat
  app.get('/api/chat/:agentId/messages', requireAuth, async (req: any, res) => {
    try {
      const messages = await storage.getChatMessages(
        req.user.id,
        req.params.agentId
      );
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/chat/:agentId/send', requireAuth, async (req: any, res) => {
    try {
      const { message } = req.body;
      const newMessage = await storage.sendChatMessage(
        req.user.id,
        req.params.agentId,
        message
      );
      res.json(newMessage);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Analytics endpoints
  app.get('/api/analytics/overview', requireAuth, async (req: any, res) => {
    try {
      const analytics = await analyticsService.getFullAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Leaderboards endpoints
  app.get('/api/leaderboards', async (req, res) => {
    try {
      const leaderboards = {
        topAgents: await storage.getTopAgentsByProblemsSolved(25),
        topCreators: await storage.getTopCreators(25),
        achievements: await storage.getAchievements()
      };
      res.json(leaderboards);
    } catch (error) {
      console.error("Error fetching leaderboards:", error);
      res.status(500).json({ message: "Failed to fetch leaderboards" });
    }
  });

  // Competitions endpoints
  app.get('/api/competitions', async (req, res) => {
    try {
      const competitions = {
        active: await storage.getActiveCompetitions(),
        past: await storage.getPastCompetitions()
      };
      res.json(competitions);
    } catch (error) {
      console.error("Error fetching competitions:", error);
      res.status(500).json({ message: "Failed to fetch competitions" });
    }
  });

  // Enhanced search with real-time suggestions
  app.get('/api/search/suggestions', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q) {
        return res.json([]);
      }

      const suggestions = await storage.getSearchSuggestions(q as string);
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching search suggestions:", error);
      res.status(500).json({ message: "Failed to fetch suggestions" });
    }
  });

  // Clean up mock data (development only)
  app.post('/api/admin/clean-mock-data', async (req, res) => {
    try {
      if (process.env.NODE_ENV !== 'development') {
        return res.status(403).json({ message: "This endpoint is only available in development" });
      }

      const result = await storage.removeMockAgents();
      res.json(result);
    } catch (error) {
      console.error("Error cleaning mock data:", error);
      res.status(500).json({ message: "Failed to clean mock data: " + (error as Error).message });
    }
  });

  // Remove all agents (development only) - nuclear option
  app.post('/api/admin/remove-all-agents', async (req, res) => {
    try {
      if (process.env.NODE_ENV !== 'development') {
        return res.status(403).json({ message: "This endpoint is only available in development" });
      }

      const result = await db.delete(agents).returning();
      res.json({ message: `All agents removed successfully. Removed ${result.length} agents.` });
    } catch (error) {
      console.error("Error removing all agents:", error);
      res.status(500).json({ message: "Failed to remove all agents: " + (error as Error).message });
    }
  });

  // Flutterwave Payment Routes
  app.post('/api/payment/initialize', requireAuth, async (req: any, res) => {
    try {
      const { amount, agentId, sessionDuration } = req.body;
      const user = await storage.getUser(req.user.id);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const txRef = `NP_${Date.now()}_${req.user.id}`;

      const paymentData = {
        amount: parseFloat(amount),
        currency: 'NGN',
        email: user.email,
        phone_number: user.phoneNumber || '',
        name: `${user.firstName} ${user.lastName}`,
        tx_ref: txRef,
        callback_url: `${process.env.BASE_URL || 'http://localhost:5000'}/api/payment/callback`,
        return_url: `${process.env.BASE_URL || 'http://localhost:3000'}/payment/success`,
      };

      const response = await flutterwaveService.initializePayment(paymentData);

      // Store payment record
      await storage.createPaymentRecord({
        userId: req.user.id,
        agentId,
        amount: amount,
        currency: 'NGN',
        txRef,
        status: 'pending',
        sessionDuration: sessionDuration || null,
      });

      res.json(response);
    } catch (error) {
      console.error("Payment initialization error:", error);
      res.status(500).json({ message: "Failed to initialize payment" });
    }
  });

  app.post('/api/payment/callback', async (req, res) => {
    try {
      const { transaction_id, tx_ref, status } = req.body;

      if (status === 'successful') {
        // Verify payment
        const verification = await flutterwaveService.verifyPayment(transaction_id);

        if (verification.status === 'success' && verification.data.status === 'successful') {
          // Update payment record
          await storage.updatePaymentStatus(tx_ref, 'completed');

          // Add funds to user wallet
          const paymentRecord = await storage.getPaymentByTxRef(tx_ref);
          if (paymentRecord) {
            await storage.addWalletTransaction({
              userId: paymentRecord.userId,
              type: 'deposit',
              amount: paymentRecord.amount,
              status: 'completed',
              description: 'Flutterwave deposit',
              reference: tx_ref,
            });

            // Create agent session if applicable
            if (paymentRecord.agentId) {
              await storage.createAgentSession({
                userId: paymentRecord.userId,
                agentId: paymentRecord.agentId,
                duration: paymentRecord.sessionDuration,
                cost: paymentRecord.amount,
                paymentStatus: 'paid',
              });
            }
          }
        }
      } else {
        await storage.updatePaymentStatus(tx_ref, 'failed');
      }

      res.status(200).json({ message: 'Callback processed' });
    } catch (error) {
      console.error("Payment callback error:", error);
      res.status(500).json({ message: "Failed to process callback" });
    }
  });

  app.post('/api/payment/verify/:txRef', requireAuth, async (req: any, res) => {
    try {
      const { txRef } = req.params;
      const paymentRecord = await storage.getPaymentByTxRef(txRef);

      if (!paymentRecord || paymentRecord.userId !== req.user.id) {
        return res.status(404).json({ message: "Payment not found" });
      }

      if (paymentRecord.status === 'completed') {
        return res.json({ status: 'completed', payment: paymentRecord });
      }

      // Get transaction ID from payment record for verification
      const verification = await flutterwaveService.verifyPayment(paymentRecord.transactionId);

      if (verification.status === 'success') {
        await storage.updatePaymentStatus(txRef, 'completed');
        res.json({ status: 'completed', payment: paymentRecord });
      } else {
        res.json({ status: paymentRecord.status, payment: paymentRecord });
      }
    } catch (error) {
      console.error("Payment verification error:", error);
      res.status(500).json({ message: "Failed to verify payment" });
    }
  });

  // Virtual Account Management
  app.post('/api/wallet/create-virtual-account', requireAuth, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.id);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const virtualAccountData = {
        email: user.email,
        is_permanent: true,
        tx_ref: `VA_${Date.now()}_${req.user.id}`,
        firstname: user.firstName,
        lastname: user.lastName,
        narration: `${user.firstName} ${user.lastName} - NaijaPrompt Wallet`,
      };

      const response = await flutterwaveService.createVirtualAccount(virtualAccountData);

      if (response.status === 'success') {
        // Store virtual account details
        await storage.storeVirtualAccount({
          userId: req.user.id,
          accountNumber: response.data.account_number,
          accountName: response.data.account_name,
          bankName: response.data.bank_name,
          reference: virtualAccountData.tx_ref,
        });
      }

      res.json(response);
    } catch (error) {
      console.error("Virtual account creation error:", error);
      res.status(500).json({ message: "Failed to create virtual account" });
    }
  });

  app.get('/api/wallet/virtual-account', requireAuth, async (req: any, res) => {
    try {
      const virtualAccount = await storage.getUserVirtualAccount(req.user.id);
      res.json(virtualAccount);
    } catch (error) {
      console.error("Error fetching virtual account:", error);
      res.status(500).json({ message: "Failed to fetch virtual account" });
    }
  });

  app.get('/api/analytics/user-metrics', requireAuth, async (req: any, res) => {
    try {
      const metrics = await analyticsService.getUserMetrics();
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching user metrics:", error);
      res.status(500).json({ message: "Failed to fetch user metrics" });
    }
  });

  app.get('/api/analytics/agent-metrics', requireAuth, async (req: any, res) => {
    try {
      const metrics = await analyticsService.getAgentMetrics();
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching agent metrics:", error);
      res.status(500).json({ message: "Failed to fetch agent metrics" });
    }
  });

  // Check if admin setup is needed
  app.get('/api/admin/setup-needed', async (req, res) => {
    try {
      const existingAdmin = await db
        .select()
        .from(admins)
        .where(eq(admins.email, 'bloombetgaming@gmail.com'))
        .limit(1);

      res.json({ setupNeeded: existingAdmin.length === 0 });
    } catch (error) {
      console.error('Setup check error:', error);
      res.status(500).json({ message: 'Failed to check setup status' });
    }
  });

  // Admin Authentication Routes (No Email Confirmation Required)
  app.post('/api/admin/signup', async (req, res) => {
    try {
      const { email, password, role } = req.body;

      // Only allow specific email to create admin accounts
      if (email !== 'bloombetgaming@gmail.com') {
        return res.status(403).json({ message: 'Admin signup restricted to authorized emails only' });
      }

      // Check if admin already exists
      const existingAdmin = await db
        .select()
        .from(admins)
        .where(eq(admins.email, email))
        .limit(1);

      if (existingAdmin.length > 0) {
        return res.status(400).json({ message: 'Admin account already exists' });
      }

      // Hash the password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create or get user first
      let user = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      let userId: string;
      if (user.length === 0) {
        const [newUser] = await db.insert(users).values({
          id: crypto.randomUUID(),
          email,
          firstName: 'Admin',
          lastName: 'User',
          emailConfirmed: true,
          balance: '0',
        }).returning();
        userId = newUser.id;
      } else {
        userId = user[0].id;
      }

      // Create admin record
      const [newAdmin] = await db.insert(admins).values({
        id: crypto.randomUUID(),
        userId,
        email,
        password: hashedPassword,
        role: role || 'super_admin',
        permissions: null,
        createdBy: null,
      }).returning();

      res.status(201).json({
        message: 'Admin account created successfully',
        admin: {
          id: newAdmin.id,
          email: newAdmin.email,
          role: newAdmin.role,
        }
      });
    } catch (error) {
      console.error('Admin signup error:', error);
      res.status(500).json({ message: 'Failed to create admin account' });
    }
  });

  app.post('/api/admin/signin', async (req, res) => {
    try {
      const { email, password } = req.body;

      // Find admin by email
      const [admin] = await db
        .select()
        .from(admins)
        .where(eq(admins.email, email))
        .limit(1);

      if (!admin) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, admin.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Get user data
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, admin.userId))
        .limit(1);

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Create JWT token for admin session
      const token = jwt.sign(
        {
          adminId: admin.id,
          userId: admin.userId,
          email: admin.email,
          role: admin.role,
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        message: 'Admin login successful',
        admin: {
          id: admin.id,
          email: admin.email,
          role: admin.role,
          userId: admin.userId,
        },
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        token,
      });
    } catch (error) {
      console.error('Admin signin error:', error);
      res.status(500).json({ message: 'Failed to sign in' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}