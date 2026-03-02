import { Controller, Post, Body, UseGuards, Req, ForbiddenException } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('v1/ai')
export class AiGatewayController {
  constructor(private gateway: AiGatewayService) {}

  @Post('request')
  @UseGuards(JwtAuthGuard)
  async request(@Req() req, @Body() body: any) {
    const orgId = req.user?.orgId || req.org?.id;
    if (!orgId) {
      throw new ForbiddenException('organization not identified');
    }
    const { modelPreference, messages, temperature } = body;
    return this.gateway.handleRequest(orgId, modelPreference, messages, temperature);
  }
}
