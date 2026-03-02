import { Injectable, BadRequestException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Organization } from './entities/organization.entity';
import { ProviderKey } from './entities/provider-key.entity';
import { encrypt, decrypt } from '../../common/utils/encryption';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization)
    private orgRepo: Repository<Organization>,
    @InjectRepository(ProviderKey)
    private keyRepo: Repository<ProviderKey>,
  ) {}

  create(name: string, monthlyBudgetCents: number) {
    const org = this.orgRepo.create({ name, monthlyBudgetCents });
    return this.orgRepo.save(org);
  }

  async findById(id: number) {
    return this.orgRepo.findOne({ where: { id } });
  }

  async addProviderKey(orgId: number, providerName: string, rawKey: string) {
    const existing = await this.keyRepo.findOne({ where: { organizationId: orgId, providerName } });
    const encryptedKey = encrypt(rawKey);
    if (existing) {
      existing.encryptedKey = encryptedKey;
      return this.keyRepo.save(existing);
    }
    const key = this.keyRepo.create({ organizationId: orgId, providerName, encryptedKey });
    return this.keyRepo.save(key);
  }

  async setPlatformApiKey(orgId: number, plainKey: string) {
    const org = await this.orgRepo.findOne({ where: { id: orgId } });
    if (!org) throw new BadRequestException('organization not found');
    const hash = await require('bcrypt').hash(plainKey, 10);
    org.apiKeyHash = hash;
    return this.orgRepo.save(org);
  }

  async getProviderKey(orgId: number, providerName: string): Promise<string | null> {
    const entry = await this.keyRepo.findOne({ where: { organizationId: orgId, providerName } });
    if (!entry) return null;
    return decrypt(entry.encryptedKey);
  }

  // other CRUD methods omitted for brevity
 }
