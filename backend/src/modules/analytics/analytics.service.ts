import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UsageRecord } from './entities/usage-record.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(UsageRecord)
    private usageRepo: Repository<UsageRecord>,
  ) {}

  async recordUsage(data: Partial<UsageRecord>) {
    const rec = this.usageRepo.create(data);
    return this.usageRepo.save(rec);
  }

  async monthlySpend(orgId: number): Promise<number> {
    const since = new Date();
    since.setDate(1);
    since.setHours(0, 0, 0, 0);
    const result = await this.usageRepo
      .createQueryBuilder('u')
      .select('SUM(u.costCents)', 'sum')
      .where('u.organizationId = :orgId', { orgId })
      .andWhere('u.createdAt >= :since', { since })
      .getRawOne();
    return parseInt(result.sum || '0', 10);
  }

  // additional analytics helpers for dashboard can be added here
}
