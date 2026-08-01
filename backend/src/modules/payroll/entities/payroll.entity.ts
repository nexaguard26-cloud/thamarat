import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('payrolls')
export class Payroll {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'payroll_number', unique: true })
  payroll_number: string;

  @Column({ name: 'employee_id' })
  employee_id: string;

  @Column({ name: 'period_start', type: 'date' })
  period_start: Date;

  @Column({ name: 'period_end', type: 'date' })
  period_end: Date;

  @Column({ name: 'basic_salary', type: 'decimal', precision: 18, scale: 2 })
  basic_salary: number;

  @Column({ name: 'allowances', type: 'decimal', precision: 18, scale: 2, default: 0 })
  allowances: number;

  @Column({ name: 'deductions', type: 'decimal', precision: 18, scale: 2, default: 0 })
  deductions: number;

  @Column({ name: 'tax', type: 'decimal', precision: 18, scale: 2, default: 0 })
  tax: number;

  @Column({ name: 'net_salary', type: 'decimal', precision: 18, scale: 2 })
  net_salary: number;

  @Column({ name: 'payment_date', type: 'date', nullable: true })
  payment_date: Date;

  @Column({ default: 'pending' })
  status: string; // 'pending', 'approved', 'paid', 'cancelled'

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
