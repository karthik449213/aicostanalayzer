import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Organization } from './organization.entity';

@Entity({ name: 'provider_keys' })
export class ProviderKey {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  organizationId: number;

  @ManyToOne(() => Organization, (org) => org.providerKeys)
  organization: Organization;

  @Column({ name: 'provider_name' })
  providerName: string;

  @Column({ name: 'encrypted_key' })
  encryptedKey: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}
