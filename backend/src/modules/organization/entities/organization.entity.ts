import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'name_ar' })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ name: 'registration_number', nullable: true })
  registration_number: string;

  @Column({ name: 'tax_id', nullable: true })
  tax_id: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  website: string;

  @Column({ name: 'logo_url', nullable: true })
  logo_url: string;

  @Column({ name: 'fiscal_year_start', type: 'date', nullable: true })
  fiscal_year_start: Date;

  @Column({ name: 'base_currency', default: 'YER' })
  base_currency: string;

  @Column({ name: 'secondary_currency', default: 'USD' })
  secondary_currency: string;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
