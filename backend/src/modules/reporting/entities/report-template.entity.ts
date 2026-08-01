import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('report_templates')
export class ReportTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column({ name: 'name_ar' })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ name: 'donor_type', nullable: true })
  donor_type: string; // 'undp', 'unicef', 'usaid', 'echo', 'fcdo', 'giz', 'custom'

  @Column({ name: 'template_config', type: 'jsonb' })
  template_config: any; // Report configuration

  @Column({ type: 'jsonb', nullable: true })
  parameters: any;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
