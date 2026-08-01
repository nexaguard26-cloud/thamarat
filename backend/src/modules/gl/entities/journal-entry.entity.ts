import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { JournalBatch } from './journal-batch.entity';
import { Account } from './account.entity';

@Entity('journal_entries')
export class JournalEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'batch_id' })
  batch_id: string;

  @ManyToOne(() => JournalBatch, (batch) => batch.entries)
  @JoinColumn({ name: 'batch_id' })
  batch: JournalBatch;

  @Column({ name: 'entry_number', unique: true })
  entry_number: string;

  @Column({ name: 'entry_date', type: 'date' })
  entry_date: Date;

  @Column({ name: 'description_ar', type: 'text' })
  description_ar: string;

  @Column({ name: 'description_en', type: 'text', nullable: true })
  description_en: string;

  @Column({ name: 'account_id' })
  account_id: string;

  @ManyToOne(() => Account)
  @JoinColumn({ name: 'account_id' })
  account: Account;

  @Column({ name: 'fund_id', nullable: true })
  fund_id: string;

  @Column({ name: 'project_id', nullable: true })
  project_id: string;

  @Column({ name: 'debit_amount', type: 'decimal', precision: 18, scale: 2, default: 0 })
  debit_amount: number;

  @Column({ name: 'credit_amount', type: 'decimal', precision: 18, scale: 2, default: 0 })
  credit_amount: number;

  @Column({ default: 'YER' })
  currency: string;

  @Column({ name: 'exchange_rate', type: 'decimal', precision: 18, scale: 6, default: 1 })
  exchange_rate: number;

  @Column({ name: 'base_currency_amount', type: 'decimal', precision: 18, scale: 2, nullable: true })
  base_currency_amount: number;

  @Column({ name: 'line_memo', type: 'text', nullable: true })
  line_memo: string;

  @Column({ name: 'source_type', nullable: true })
  source_type: string;

  @Column({ name: 'source_id', nullable: true })
  source_id: string;

  @Column({ default: 'posted' })
  status: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @Column({ name: 'created_by', nullable: true })
  created_by: string;

  @Column({ name: 'updated_by', nullable: true })
  updated_by: string;
}
