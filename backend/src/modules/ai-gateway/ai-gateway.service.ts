import { Injectable, BadRequestException, ForbiddenException } from '@nestjs/common';
import { RoutingService } from '../routing/routing.service';
import { CacheService } from '../cache/cache.service';
import { OrganizationService } from '../organization/organization.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { estimateTokens } from '../../common/utils/token-estimator';

@Injectable()
export class AiGatewayService {
  constructor(
    private routing: RoutingService,
    private cache: CacheService,
    private orgService: OrganizationService,
    private analytics: AnalyticsService,
  ) {}

  async handleRequest(
    orgId: number,
    modelPreference: string,
    messages: any[],
    temperature: number,
  ) {
    // budget check
    const spend = await this.analytics.monthlySpend(orgId);
    const org = await this.orgService.findById(orgId);
    const budgetCents = org.monthlyBudgetCents;
    if (spend >= budgetCents) {
      throw new ForbiddenException('budget exceeded');
    }
    if (spend / budgetCents >= 0.9) {
      // log warning in real logger
      console.warn('org', orgId, 'within 90% of budget');
    }

    const tokenEstimate = estimateTokens(messages);
    const chosen = await this.routing.chooseModel(modelPreference, messages);

    const cacheKey = this.cache.buildKey(messages, temperature, chosen);
    const cached = await this.cache.get(cacheKey);
    if (cached) {
      this.analytics.recordUsage({
        organizationId: orgId,
        modelUsed: chosen,
        inputTokens: tokenEstimate,
        outputTokens: tokenEstimate, // for simplicity
        latencyMs: 0,
        costCents: 0,
        cacheHit: true,
      });
      return cached;
    }

    const providerKey = await this.orgService.getProviderKey(orgId, chosen.provider);
    if (!providerKey) {
      throw new BadRequestException('no provider key for selected model');
    }

    // call provider service (abstracted by routing)
    const start = Date.now();
    const response = await this.routing.callProvider(chosen, messages, temperature, providerKey);
    const latency = Date.now() - start;

    const cost = this.routing.calculateCost(chosen.name, tokenEstimate, estimateTokens([response]));

    await this.cache.set(cacheKey, response, org.cacheTtlSeconds);
    await this.analytics.recordUsage({
      organizationId: orgId,
      modelUsed: chosen.name,
      inputTokens: tokenEstimate,
      outputTokens: estimateTokens([response]),
      latencyMs: latency,
      costCents: Math.round(cost * 100),
      cacheHit: false,
    });

    return response;
  }
}
