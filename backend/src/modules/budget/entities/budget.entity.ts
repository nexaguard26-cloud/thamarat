import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('budgets')
export class Budget {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'budget_number', unique: true })
  budget_number: string;

  @Column({ name: 'name_ar' })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ name: 'fiscal_year' })
  fiscal_year: string;

  @Column({ name: 'total_amount', type: 'decimal', precision: 18, scale: 2 })
  total_amount: number;

  @Column({ name: 'allocated_amount', type: 'decimal', precision: 18, scale: 2, default: 0 })
  allocated_amount: number;

  @Column({ name: 'spent_amount', type: 'decimal', precision: 18, scale: 2, default: 0 })
  spent_amount: number;

  @Column({ name: 'remaining_amount', type: 'decimal', precision: 18, scale: 2, default: 0 })
  remaining_amount: number;

  @Column({ default: 'active' })
  status: string;

  @Column({ nullable: true })
  description: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
