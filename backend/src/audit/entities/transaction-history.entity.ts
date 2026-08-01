import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('transaction_history')
export class TransactionHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'entity_type' })
  entity_type: string;

  @Column({ name: 'entity_id' })
  entity_id: string;

  @Column({ name: 'transaction_hash', length: 64 })
  transaction_hash: string; // Hash of all transaction details

  @Column({ name: 'previous_hash', length: 64, nullable: true })
  previous_hash: string; // Hash of previous transaction (blockchain-like)

  @Column({ name: 'transaction_data', type: 'jsonb' })
  transaction_data: any;

  @Index()
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;
}
