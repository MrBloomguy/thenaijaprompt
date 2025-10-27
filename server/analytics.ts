
import { db } from './db';
import { sql } from 'drizzle-orm';
import { agents, agentSessions, users, agentInteractions, agentReviews } from '../shared/schema';

export interface AnalyticsData {
  overview: {
    totalUsers: number;
    totalAgents: number;
    totalSessions: number;
    totalRevenue: string;
  };
  userMetrics: {
    dailyActiveUsers: number;
    weeklyActiveUsers: number;
    monthlyActiveUsers: number;
    newUsersToday: number;
  };
  agentMetrics: {
    topPerformingAgents: any[];
    categoryDistribution: any[];
    averageRating: number;
    totalInteractions: number;
  };
  revenueMetrics: {
    dailyRevenue: string;
    weeklyRevenue: string;
    monthlyRevenue: string;
    revenueByCategory: any[];
  };
  engagementMetrics: {
    averageSessionDuration: number;
    repeatUserRate: number;
    conversionRate: number;
  };
}

export class AnalyticsService {
  async getOverviewMetrics(): Promise<AnalyticsData['overview']> {
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [agentCount] = await db.select({ count: sql<number>`count(*)` }).from(agents);
    const [sessionCount] = await db.select({ count: sql<number>`count(*)` }).from(agentSessions);
    const [revenue] = await db.select({ 
      total: sql<string>`sum(${agentSessions.cost})` 
    }).from(agentSessions).where(sql`${agentSessions.paymentStatus} = 'paid'`);

    return {
      totalUsers: userCount.count,
      totalAgents: agentCount.count,
      totalSessions: sessionCount.count,
      totalRevenue: revenue.total || '0.00',
    };
  }

  async getUserMetrics(): Promise<AnalyticsData['userMetrics']> {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [dailyActive] = await db.select({ count: sql<number>`count(distinct ${agentSessions.userId})` })
      .from(agentSessions)
      .where(sql`${agentSessions.createdAt} >= ${oneDayAgo}`);

    const [weeklyActive] = await db.select({ count: sql<number>`count(distinct ${agentSessions.userId})` })
      .from(agentSessions)
      .where(sql`${agentSessions.createdAt} >= ${oneWeekAgo}`);

    const [monthlyActive] = await db.select({ count: sql<number>`count(distinct ${agentSessions.userId})` })
      .from(agentSessions)
      .where(sql`${agentSessions.createdAt} >= ${oneMonthAgo}`);

    const [newUsers] = await db.select({ count: sql<number>`count(*)` })
      .from(users)
      .where(sql`${users.createdAt} >= ${oneDayAgo}`);

    return {
      dailyActiveUsers: dailyActive.count,
      weeklyActiveUsers: weeklyActive.count,
      monthlyActiveUsers: monthlyActive.count,
      newUsersToday: newUsers.count,
    };
  }

  async getAgentMetrics(): Promise<AnalyticsData['agentMetrics']> {
    const topAgents = await db.select({
      id: agents.id,
      title: agents.title,
      category: agents.category,
      problemsSolved: agents.problemsSolved,
      totalEarnings: agents.totalEarnings,
    })
    .from(agents)
    .orderBy(sql`${agents.problemsSolved} desc`)
    .limit(10);

    const categoryDist = await db.select({
      category: agents.category,
      count: sql<number>`count(*)`,
    })
    .from(agents)
    .groupBy(agents.category);

    const [avgRating] = await db.select({
      rating: sql<number>`avg(${agentReviews.rating})`,
    }).from(agentReviews);

    const [interactions] = await db.select({
      count: sql<number>`count(*)`,
    }).from(agentInteractions);

    return {
      topPerformingAgents: topAgents,
      categoryDistribution: categoryDist,
      averageRating: avgRating.rating || 0,
      totalInteractions: interactions.count,
    };
  }

  async getRevenueMetrics(): Promise<AnalyticsData['revenueMetrics']> {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [dailyRev] = await db.select({
      total: sql<string>`sum(${agentSessions.cost})`,
    })
    .from(agentSessions)
    .where(sql`${agentSessions.createdAt} >= ${oneDayAgo} AND ${agentSessions.paymentStatus} = 'paid'`);

    const [weeklyRev] = await db.select({
      total: sql<string>`sum(${agentSessions.cost})`,
    })
    .from(agentSessions)
    .where(sql`${agentSessions.createdAt} >= ${oneWeekAgo} AND ${agentSessions.paymentStatus} = 'paid'`);

    const [monthlyRev] = await db.select({
      total: sql<string>`sum(${agentSessions.cost})`,
    })
    .from(agentSessions)
    .where(sql`${agentSessions.createdAt} >= ${oneMonthAgo} AND ${agentSessions.paymentStatus} = 'paid'`);

    const revenueByCategory = await db.select({
      category: agents.category,
      revenue: sql<string>`sum(${agentSessions.cost})`,
    })
    .from(agentSessions)
    .leftJoin(agents, sql`${agentSessions.agentId} = ${agents.id}`)
    .where(sql`${agentSessions.paymentStatus} = 'paid'`)
    .groupBy(agents.category);

    return {
      dailyRevenue: dailyRev.total || '0.00',
      weeklyRevenue: weeklyRev.total || '0.00',
      monthlyRevenue: monthlyRev.total || '0.00',
      revenueByCategory,
    };
  }

  async getEngagementMetrics(): Promise<AnalyticsData['engagementMetrics']> {
    const [avgDuration] = await db.select({
      duration: sql<number>`avg(${agentSessions.duration})`,
    }).from(agentSessions);

    const [totalUsers] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [repeatUsers] = await db.select({ 
      count: sql<number>`count(distinct ${agentSessions.userId})` 
    })
    .from(agentSessions)
    .where(sql`${agentSessions.userId} in (
      select ${agentSessions.userId} from ${agentSessions} 
      group by ${agentSessions.userId} 
      having count(*) > 1
    )`);

    const [paidSessions] = await db.select({ count: sql<number>`count(*)` })
      .from(agentSessions)
      .where(sql`${agentSessions.paymentStatus} = 'paid'`);

    const [totalSessions] = await db.select({ count: sql<number>`count(*)` })
      .from(agentSessions);

    return {
      averageSessionDuration: avgDuration.duration || 0,
      repeatUserRate: totalUsers.count > 0 ? (repeatUsers.count / totalUsers.count) * 100 : 0,
      conversionRate: totalSessions.count > 0 ? (paidSessions.count / totalSessions.count) * 100 : 0,
    };
  }

  async getFullAnalytics(): Promise<AnalyticsData> {
    const [overview, userMetrics, agentMetrics, revenueMetrics, engagementMetrics] = await Promise.all([
      this.getOverviewMetrics(),
      this.getUserMetrics(),
      this.getAgentMetrics(),
      this.getRevenueMetrics(),
      this.getEngagementMetrics(),
    ]);

    return {
      overview,
      userMetrics,
      agentMetrics,
      revenueMetrics,
      engagementMetrics,
    };
  }
}

export const analyticsService = new AnalyticsService();
