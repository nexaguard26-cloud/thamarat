import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ReportTemplate } from './report-template.entity';

@Entity('generated_reports')
export class GeneratedReport {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'template_id' })
  template_id: string;

  @ManyToOne(() => ReportTemplate)
  @JoinColumn({ name: 'template_id' })
  template: ReportTemplate;

  @Column({ name: 'report_number', unique: true })
  report_number: string;

  @Column({ name: 'report_name', nullable: true })
  report_name: string;

  @Column({ type: 'jsonb', nullable: true })
  parameters: any;

  @Column({ name: 'period_start', type: 'date', nullable: true })
  period_start: Date;

  @Column({ name: 'period_end', type: 'date', nullable: true })
  period_end: Date;

  @Column({ name: 'generated_by', nullable: true })
  generated_by: string;

  @CreateDateColumn({ name: 'generated_at' })
  generated_at: Date;

  @Column({ name: 'file_path', nullable: true })
  file_path: string;

  @Column({ name: 'file_format', nullable: true })
  file_format: string; // 'pdf', 'excel', 'csv'

  @Column({ default: 'completed' })
  status: string;
}
