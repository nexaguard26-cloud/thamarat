import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { FundingAgreement } from './funding-agreement.entity';

@Entity('funds')
export class Fund {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'funding_agreement_id', nullable: true })
  funding_agreement_id: string;

  @ManyToOne(() => FundingAgreement)
  @JoinColumn({ name: 'funding_agreement_id' })
  funding_agreement: FundingAgreement;

  @Column({ name: 'fund_number', unique: true })
  fund_number: string;

  @Column({ name: 'name_ar' })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ name: 'fund_type' })
  fund_type: string; // 'restricted', 'unrestricted', 'purpose_restricted', 'time_restricted'

  @Column({ name: 'restriction_type', nullable: true })
  restriction_type: string;

  @Column({ name: 'total_amount', type: 'decimal', precision: 18, scale: 2 })
  total_amount: number;

  @Column({ name: 'available_amount', type: 'decimal', precision: 18, scale: 2 })
  available_amount: number;

  @Column({ name: 'committed_amount', type: 'decimal', precision: 18, scale: 2, default: 0 })
  committed_amount: number;

  @Column({ name: 'spent_amount', type: 'decimal', precision: 18, scale: 2, default: 0 })
  spent_amount: number;

  @Column({ default: 'USD' })
  currency: string;

  @Column({ name: 'start_date', type: 'date', nullable: true })
  start_date: Date;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  end_date: Date;

  @Column({ default: 'active' })
  status: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
