import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { ProviderKey } from './provider-key.entity';

@Entity({ name: 'organizations' })
export class Organization {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column({ name: 'monthly_budget_cents', type: 'bigint', default: 0 })
  monthlyBudgetCents: number;

  @Column({ name: 'cache_ttl_seconds', type: 'int', default: 3600 })
  cacheTtlSeconds: number;

  @OneToMany(() => User, (user) => user.organization)
  users: User[];

  @OneToMany(() => ProviderKey, (k) => k.organization)
  providerKeys: ProviderKey[];

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  // platform-issued API key (hashed) for gateway authentication
  @Column({ name: 'api_key_hash', nullable: true })
  apiKeyHash: string;
}
