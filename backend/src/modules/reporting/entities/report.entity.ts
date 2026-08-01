import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('reports')
export class Report {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'report_number', unique: true })
  report_number: string;

  @Column({ name: 'name_ar' })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ name: 'report_type' })
  report_type: string; // 'financial', 'operational', 'hr', 'budget', 'custom'

  @Column({ name: 'report_format' })
  report_format: string; // 'pdf', 'excel', 'csv', 'json'

  @Column({ name: 'parameters', type: 'jsonb', nullable: true })
  parameters: Record<string, any>;

  @Column({ name: 'generated_by' })
  generated_by: string;

  @Column({ name: 'generated_at', type: 'timestamp' })
  generated_at: Date;

  @Column({ name: 'file_path', nullable: true })
  file_path: string;

  @Column({ name: 'file_size', nullable: true })
  file_size: number;

  @Column({ default: 'completed' })
  status: string; // 'pending', 'processing', 'completed', 'failed'

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
