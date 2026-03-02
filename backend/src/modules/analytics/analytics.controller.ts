import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('organizations')
export class AnalyticsController {
  constructor(private analytics: AnalyticsService) {}

  @Get('analytics')
  @UseGuards(JwtAuthGuard)
  async getOrgAnalytics(@Req() req) {
    const orgId = req.user.orgId;
    const total = await this.analytics.monthlySpend(orgId);
    // placeholder values for others
    return {
      totalCost: total / 100,
      estimatedWithoutOptimizer: total / 50, // dummy
      savings: total / 100,
      modelCounts: [],
      cacheHits: 0,
      cacheMisses: 0,
      tokenHistory: [],
      latencyAvg: 0,
      budgetUsagePercent: 0,
    };
  }
}
