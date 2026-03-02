import { Controller, Post, Body, UseGuards, Req, Get, Param } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('organizations')
export class OrganizationController {
  constructor(private orgService: OrganizationService) {}

  @Post()
  async create(@Body() body: { name: string; monthlyBudgetCents: number }) {
    return this.orgService.create(body.name, body.monthlyBudgetCents);
  }

  @Post(':id/provider-key')
  @UseGuards(JwtAuthGuard)
  async addKey(
    @Param('id') id: string,
    @Body() body: { providerName: string; key: string },
    @Req() req,
  ) {
    // in a real app check req.user.orgId matches id
    return this.orgService.addProviderKey(parseInt(id, 10), body.providerName, body.key);
  }

  @Post(':id/platform-key')
  @UseGuards(JwtAuthGuard)
  async setPlatformKey(
    @Param('id') id: string,
    @Body() body: { key: string },
    @Req() req,
  ) {
    // ensure user has access
    return this.orgService.setPlatformApiKey(parseInt(id, 10), body.key);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async get(@Param('id') id: string) {
    return this.orgService.orgRepo.findOne({ where: { id: parseInt(id, 10) } });
  }
}
