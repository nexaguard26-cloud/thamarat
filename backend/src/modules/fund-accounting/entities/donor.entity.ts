import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('donors')
export class Donor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'name_ar' })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ unique: true, nullable: true })
  code: string;

  @Column({ name: 'donor_type', nullable: true })
  donor_type: string; // 'un', 'usaid', 'echo', 'giz', 'other'

  @Column({ name: 'contact_person', nullable: true })
  contact_person: string;

  @Column({ name: 'contact_email', nullable: true })
  contact_email: string;

  @Column({ name: 'contact_phone', nullable: true })
  contact_phone: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ name: 'tax_id', nullable: true })
  tax_id: string;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
