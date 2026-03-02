import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'usage_records' })
export class UsageRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  organizationId: number;

  @Column()
  modelUsed: string;

  @Column()
  inputTokens: number;

  @Column()
  outputTokens: number;

  @Column()
  latencyMs: number;

  @Column({ type: 'bigint' })
  costCents: number;

  @Column({ default: false })
  cacheHit: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}
