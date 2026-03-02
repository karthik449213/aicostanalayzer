import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get('health')
  health() {
    return { status: 'ok' };
  }

  @Get('metrics')
  metrics() {
    // placeholder for Prometheus metrics; in free tier, we simply return simple stats
    return 'ai_usage_optimizer_metrics 1';
  }
}
