import { sql } from 'drizzle-orm';
import {
  boolean,
  decimal,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
  unique,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth


// Admins table
export const admins = pgTable("admins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(), // Hashed password for direct admin login
  role: varchar("role").default("admin"), // admin, super_admin
  permissions: jsonb("permissions"), // Array of permissions
  createdAt: timestamp("created_at").defaultNow(),
  createdBy: varchar("created_by").references((): any => admins.id),
});

// Admin actions log
export const adminActions = pgTable("admin_actions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adminId: varchar("admin_id").references(() => admins.id).notNull(),
  action: varchar("action").notNull(), // delist_agent, ban_user, send_notification, etc.
  targetType: varchar("target_type"), // user, agent, etc.
  targetId: varchar("target_id"),
  details: jsonb("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Pinned agents
export const pinnedAgents = pgTable("pinned_agents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentId: varchar("agent_id").references(() => agents.id).notNull(),
  position: integer("position").notNull(), // 1-5 for frontpage
  pinnedBy: varchar("pinned_by").references(() => admins.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});


export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table for Replit Auth
export const users: any = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  balance: decimal("balance", { precision: 10, scale: 2 }).default("0.00"), // Naira balance (fiat money)
  points: integer("points").default(0), // Reward points (separate from balance)
  referralCode: varchar("referral_code").unique(),
  referredBy: varchar("referred_by").references((): any => users.id),
  isCreator: boolean("is_creator").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  inviteCode: varchar("invite_code").unique(),
  referralCount: integer("referral_count").default(0),
  totalEarned: decimal("total_earned", { precision: 10, scale: 2 }).default("0.00"),
  virtualAccountNumber: varchar("virtual_account_number"),
  virtualAccountName: varchar("virtual_account_name"),
  virtualBankName: varchar("virtual_bank_name"),
  lastLoginAt: timestamp("last_login_at"),
  loginStreak: integer("login_streak").default(0),
  lastRewardDate: timestamp("last_reward_date"),
  totalLogins: integer("total_logins").default(0),
  emailConfirmed: boolean("email_confirmed").default(false),
});

// AI Agents table
export const agents = pgTable("agents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  category: varchar("category").notNull(), // Personal, Work, Investment, Game, Writing, etc.
  pricePerHour: decimal("price_per_hour", { precision: 10, scale: 2 }),
  pricePerSession: decimal("price_per_session", { precision: 10, scale: 2 }),
  imageUrl: varchar("image_url"),
  agentUrl: varchar("agent_url"), // Link to agent website/app
  screenshots: jsonb("screenshots"), // Array of screenshot URLs
  isPremium: boolean("is_premium").default(false),
  isActive: boolean("is_active").default(true),
  isFeatured: boolean("is_featured").default(false),
  creatorId: varchar("creator_id").references(() => users.id).notNull(),
  totalEarnings: decimal("total_earnings", { precision: 12, scale: 2 }).default("0.00"),
  problemsSolved: integer("problems_solved").default(0),
  weeklyProblemsSolved: integer("weekly_problems_solved").default(0),
  responseTime: integer("response_time_minutes").default(2),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Agent interactions (likes, bookmarks, follows)
export const agentInteractions = pgTable("agent_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  agentId: varchar("agent_id").references(() => agents.id).notNull(),
  type: varchar("type").notNull(), // 'like', 'bookmark', 'follow'
  createdAt: timestamp("created_at").defaultNow(),
});

// Agent reviews and ratings
export const agentReviews = pgTable("agent_reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  agentId: varchar("agent_id").references(() => agents.id).notNull(),
  rating: integer("rating").notNull(), // 1-5 stars
  review: text("review"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Agent usage sessions
export const agentSessions = pgTable("agent_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  agentId: varchar("agent_id").references(() => agents.id).notNull(),
  duration: integer("duration_minutes"),
  cost: decimal("cost", { precision: 10, scale: 2 }),
  problemSolved: boolean("problem_solved").default(false),
  paymentStatus: varchar("payment_status").default("pending"), // pending, paid, failed
  createdAt: timestamp("created_at").defaultNow(),
});

// Referrals table
export const referrals = pgTable("referrals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referrerId: varchar("referrer_id").references(() => users.id).notNull(),
  referredUserId: varchar("referred_user_id").references(() => users.id).notNull(),
  bonus: decimal("bonus", { precision: 10, scale: 2 }).default("500.00"),
  status: varchar("status").default("pending"), // pending, paid
  createdAt: timestamp("created_at").defaultNow(),
});

// Wallet transactions
export const walletTransactions = pgTable("wallet_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: varchar("type").notNull(), // deposit, withdrawal, payment, refund, bonus
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: varchar("status").default("completed"), // pending, completed, failed
  description: text("description"),
  reference: varchar("reference"), // transaction reference
  createdAt: timestamp("created_at").defaultNow(),
});

// Notifications
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: varchar("type").notNull(), // review, payment, system, referral
  title: varchar("title").notNull(),
  message: text("message"),
  isRead: boolean("is_read").default(false),
  relatedId: varchar("related_id"), // related resource ID
  createdAt: timestamp("created_at").defaultNow(),
});

// Agent requests/bookings
export const agentRequests = pgTable("agent_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  agentId: varchar("agent_id").references(() => agents.id).notNull(),
  message: text("message"),
  status: varchar("status").default("pending"), // pending, accepted, rejected, completed
  scheduledAt: timestamp("scheduled_at"),
  duration: integer("duration_minutes"),
  cost: decimal("cost", { precision: 10, scale: 2 }),
  paymentStatus: varchar("payment_status").default("pending"), // pending, paid, refunded
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Agent upvotes
export const agentUpvotes = pgTable("agent_upvotes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  agentId: varchar("agent_id").references(() => agents.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userAgentUnique: unique().on(table.userId, table.agentId),
}));

// Agent comments
export const agentComments: any = pgTable("agent_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  agentId: varchar("agent_id").references(() => agents.id).notNull(),
  content: text("content").notNull(),
  parentId: varchar("parent_id").references((): any => agentComments.id), // for nested replies
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const adminsRelations = relations(admins, ({ one, many }) => ({
  user: one(users, {
    fields: [admins.userId],
    references: [users.id],
  }),
  actions: many(adminActions),
  pinnedAgents: many(pinnedAgents),
  creator: one(admins, {
    fields: [admins.createdBy],
    references: [admins.id],
  }),
}));

export const adminActionsRelations = relations(adminActions, ({ one }) => ({
  admin: one(admins, {
    fields: [adminActions.adminId],
    references: [admins.id],
  }),
}));

export const pinnedAgentsRelations = relations(pinnedAgents, ({ one }) => ({
  agent: one(agents, {
    fields: [pinnedAgents.agentId],
    references: [agents.id],
  }),
  admin: one(admins, {
    fields: [pinnedAgents.pinnedBy],
    references: [admins.id],
  }),
}));

export const usersRelations = relations(users, ({ many, one }) => ({
  createdAgents: many(agents),
  interactions: many(agentInteractions),
  reviews: many(agentReviews),
  sessions: many(agentSessions),
  referralsGiven: many(referrals, { relationName: "referrer" }),
  referralsReceived: many(referrals, { relationName: "referred" }),
  referredByUser: one(users, {
    fields: [users.referredBy],
    references: [users.id],
  }),
  walletTransactions: many(walletTransactions),
  notifications: many(notifications),
  agentRequests: many(agentRequests),
  upvotes: many(agentUpvotes),
  comments: many(agentComments),
}));

export const agentsRelations = relations(agents, ({ one, many }) => ({
  creator: one(users, {
    fields: [agents.creatorId],
    references: [users.id],
  }),
  interactions: many(agentInteractions),
  reviews: many(agentReviews),
  sessions: many(agentSessions),
  requests: many(agentRequests),
  upvotes: many(agentUpvotes),
  comments: many(agentComments),
}));

export const agentInteractionsRelations = relations(agentInteractions, ({ one }) => ({
  user: one(users, {
    fields: [agentInteractions.userId],
    references: [users.id],
  }),
  agent: one(agents, {
    fields: [agentInteractions.agentId],
    references: [agents.id],
  }),
}));

export const agentReviewsRelations = relations(agentReviews, ({ one }) => ({
  user: one(users, {
    fields: [agentReviews.userId],
    references: [users.id],
  }),
  agent: one(agents, {
    fields: [agentReviews.agentId],
    references: [agents.id],
  }),
}));

export const walletTransactionsRelations = relations(walletTransactions, ({ one }) => ({
  user: one(users, {
    fields: [walletTransactions.userId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const agentRequestsRelations = relations(agentRequests, ({ one }) => ({
  user: one(users, {
    fields: [agentRequests.userId],
    references: [users.id],
  }),
  agent: one(agents, {
    fields: [agentRequests.agentId],
    references: [agents.id],
  }),
}));

export const agentUpvotesRelations = relations(agentUpvotes, ({ one }) => ({
  user: one(users, {
    fields: [agentUpvotes.userId],
    references: [users.id],
  }),
  agent: one(agents, {
    fields: [agentUpvotes.agentId],
    references: [agents.id],
  }),
}));

export const agentCommentsRelations = relations(agentComments, ({ one, many }) => ({
  user: one(users, {
    fields: [agentComments.userId],
    references: [users.id],
  }),
  agent: one(agents, {
    fields: [agentComments.agentId],
    references: [agents.id],
  }),
  parent: one(agentComments, {
    fields: [agentComments.parentId],
    references: [agentComments.id],
    relationName: "parentComment",
  }),
  replies: many(agentComments, {
    relationName: "parentComment",
  }),
}));

export const agentSessionsRelations = relations(agentSessions, ({ one }) => ({
  user: one(users, {
    fields: [agentSessions.userId],
    references: [users.id],
  }),
  agent: one(agents, {
    fields: [agentSessions.agentId],
    references: [agents.id],
  }),
}));

export const referralsRelations = relations(referrals, ({ one }) => ({
  referrer: one(users, {
    fields: [referrals.referrerId],
    references: [users.id],
    relationName: "referrer",
  }),
  referredUser: one(users, {
    fields: [referrals.referredUserId],
    references: [users.id],
    relationName: "referred",
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAgentSchema = createInsertSchema(agents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  totalEarnings: true,
  problemsSolved: true,
  weeklyProblemsSolved: true,
});

export const insertAgentReviewSchema = createInsertSchema(agentReviews).omit({
  id: true,
  createdAt: true,
});

export const insertAgentSessionSchema = createInsertSchema(agentSessions).omit({
  id: true,
  createdAt: true,
});

export const insertWalletTransactionSchema = createInsertSchema(walletTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export const insertAgentRequestSchema = createInsertSchema(agentRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAgentUpvoteSchema = createInsertSchema(agentUpvotes).omit({
  id: true,
  createdAt: true,
});

export const insertAgentCommentSchema = createInsertSchema(agentComments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAdminSchema = createInsertSchema(admins).omit({
  id: true,
  createdAt: true,
});

export const insertAdminActionSchema = createInsertSchema(adminActions).omit({
  id: true,
  createdAt: true,
});

export const insertPinnedAgentSchema = createInsertSchema(pinnedAgents).omit({
  id: true,
  createdAt: true,
});

// Types
export type Admin = typeof admins.$inferSelect;
export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type AdminAction = typeof adminActions.$inferSelect;
export type InsertAdminAction = z.infer<typeof insertAdminActionSchema>;
export type PinnedAgent = typeof pinnedAgents.$inferSelect;
export type InsertPinnedAgent = z.infer<typeof insertPinnedAgentSchema>;
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type Agent = typeof agents.$inferSelect;
export type AgentInteraction = typeof agentInteractions.$inferSelect;
export type AgentReview = typeof agentReviews.$inferSelect;
export type AgentSession = typeof agentSessions.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
export type WalletTransaction = typeof walletTransactions.$inferSelect;
export type InsertWalletTransaction = z.infer<typeof insertWalletTransactionSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type AgentRequest = typeof agentRequests.$inferSelect;
export type InsertAgentRequest = z.infer<typeof insertAgentRequestSchema>;
export type AgentUpvote = typeof agentUpvotes.$inferSelect;
export type InsertAgentUpvote = z.infer<typeof insertAgentUpvoteSchema>;
export type AgentComment = typeof agentComments.$inferSelect;
export type InsertAgentComment = z.infer<typeof insertAgentCommentSchema>;
export type InsertAgentReview = z.infer<typeof insertAgentReviewSchema>;
export type InsertAgentSession = z.infer<typeof insertAgentSessionSchema>;