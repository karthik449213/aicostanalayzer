import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as bcrypt from 'bcrypt';
import { getRepository } from 'typeorm';
import { Organization } from '../../modules/organization/entities/organization.entity';

@Injectable()
export class ApiKeyMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    const key = req.header('x-org-api-key');
    if (!key) return next();
    const orgRepo = getRepository(Organization);
    const orgs = await orgRepo.find();
    for (const org of orgs) {
      if (org.apiKeyHash && (await bcrypt.compare(key, org.apiKeyHash))) {
        // attach org info to request
        (req as any).org = { id: org.id };
        return next();
      }
    }
    throw new UnauthorizedException('invalid api key');
  }
}
