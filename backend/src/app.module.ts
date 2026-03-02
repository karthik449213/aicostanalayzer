import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { OrganizationModule } from './modules/organization/organization.module';
import { AiGatewayModule } from './modules/ai-gateway/ai-gateway.module';
import { RoutingModule } from './modules/routing/routing.module';
import { CacheModule } from './modules/cache/cache.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { HealthController } from './common/controllers/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false, // use migrations in production
    }),
    AuthModule,
    OrganizationModule,
    AiGatewayModule,
    RoutingModule,
    CacheModule,
    AnalyticsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
