import { Module } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';
import { AiGatewayController } from './ai-gateway.controller';
import { RoutingModule } from '../routing/routing.module';
import { CacheModule } from '../cache/cache.module';
import { OrganizationModule } from '../organization/organization.module';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
  imports: [RoutingModule, CacheModule, OrganizationModule, AnalyticsModule],
  providers: [AiGatewayService],
  controllers: [AiGatewayController],
})
export class AiGatewayModule {}
