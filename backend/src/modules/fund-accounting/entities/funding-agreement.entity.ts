import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Donor } from './donor.entity';
import { Fund } from './fund.entity';

@Entity('funding_agreements')
export class FundingAgreement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'donor_id' })
  donor_id: string;

  @ManyToOne(() => Donor)
  @JoinColumn({ name: 'donor_id' })
  donor: Donor;

  @Column({ name: 'agreement_number', unique: true })
  agreement_number: string;

  @Column({ name: 'title_ar' })
  title_ar: string;

  @Column({ name: 'title_en', nullable: true })
  title_en: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'total_amount', type: 'decimal', precision: 18, scale: 2 })
  total_amount: number;

  @Column({ default: 'USD' })
  currency: string;

  @Column({ name: 'start_date', type: 'date' })
  start_date: Date;

  @Column({ name: 'end_date', type: 'date' })
  end_date: Date;

  @Column({ name: 'reporting_frequency', nullable: true })
  reporting_frequency: string; // 'monthly', 'quarterly', 'semi-annually', 'annually'

  @Column({ default: 'active' })
  status: string; // 'draft', 'active', 'closed', 'terminated'

  @Column({ name: 'indirect_cost_rate', type: 'decimal', precision: 5, scale: 2, default: 0 })
  indirect_cost_rate: number;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @OneToMany(() => Fund, (fund) => fund.funding_agreement)
  funds: Fund[];
}
