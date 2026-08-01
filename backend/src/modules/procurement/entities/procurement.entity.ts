import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('procurements')
export class Procurement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'procurement_number', unique: true })
  procurement_number: string;

  @Column({ name: 'name_ar' })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ name: 'procurement_type' })
  procurement_type: string; // 'goods', 'services', 'works'

  @Column({ name: 'estimated_amount', type: 'decimal', precision: 18, scale: 2 })
  estimated_amount: number;

  @Column({ name: 'actual_amount', type: 'decimal', precision: 18, scale: 2, nullable: true })
  actual_amount: number;

  @Column({ name: 'supplier_id', nullable: true })
  supplier_id: string;

  @Column({ default: 'draft' })
  status: string; // 'draft', 'pending', 'approved', 'rejected', 'completed'

  @Column({ name: 'request_date', type: 'date', nullable: true })
  request_date: Date;

  @Column({ name: 'approval_date', type: 'date', nullable: true })
  approval_date: Date;

  @Column({ nullable: true })
  description: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
