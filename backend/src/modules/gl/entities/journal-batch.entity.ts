import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { JournalEntry } from './journal-entry.entity';
import { User } from '../../users/entities/user.entity';

@Entity('journal_batches')
export class JournalBatch {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'batch_number', unique: true })
  batch_number: string;

  @Column({ name: 'batch_date', type: 'date' })
  batch_date: Date;

  @Column({ name: 'description_ar', type: 'text', nullable: true })
  description_ar: string;

  @Column({ name: 'description_en', type: 'text', nullable: true })
  description_en: string;

  @Column({ name: 'source_type', nullable: true })
  source_type: string;

  @Column({ name: 'source_reference', nullable: true })
  source_reference: string;

  @Column({ default: 'draft' })
  status: string;

  @Column({ name: 'posted_by', nullable: true })
  posted_by: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'posted_by' })
  posted_user: User;

  @Column({ name: 'posted_at', nullable: true })
  posted_at: Date;

  @Column({ name: 'reversal_date', type: 'date', nullable: true })
  reversal_date: Date;

  @Column({ name: 'is_reversal', default: false })
  is_reversal: boolean;

  @Column({ name: 'original_batch_id', nullable: true })
  original_batch_id: string;

  @ManyToOne(() => JournalBatch)
  @JoinColumn({ name: 'original_batch_id' })
  original_batch: JournalBatch;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @Column({ name: 'created_by', nullable: true })
  created_by: string;

  @Column({ name: 'updated_by', nullable: true })
  updated_by: string;

  @OneToMany(() => JournalEntry, (entry) => entry.batch)
  entries: JournalEntry[];
}
