import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('assets')
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'asset_number', unique: true })
  asset_number: string;

  @Column({ name: 'name_ar' })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ name: 'asset_type' })
  asset_type: string; // 'property', 'equipment', 'vehicle', 'furniture', 'computer', 'other'

  @Column({ name: 'purchase_date', type: 'date' })
  purchase_date: Date;

  @Column({ name: 'purchase_cost', type: 'decimal', precision: 18, scale: 2 })
  purchase_cost: number;

  @Column({ name: 'current_value', type: 'decimal', precision: 18, scale: 2 })
  current_value: number;

  @Column({ name: 'depreciation_rate', type: 'decimal', precision: 5, scale: 2, default: 0 })
  depreciation_rate: number;

  @Column({ name: 'accumulated_depreciation', type: 'decimal', precision: 18, scale: 2, default: 0 })
  accumulated_depreciation: number;

  @Column({ name: 'useful_life_years', nullable: true })
  useful_life_years: number;

  @Column({ name: 'location_id', nullable: true })
  location_id: string;

  @Column({ name: 'assigned_to', nullable: true })
  assigned_to: string;

  @Column({ name: 'serial_number', nullable: true })
  serial_number: string;

  @Column({ default: 'active' })
  status: string; // 'active', 'disposed', 'under_maintenance'

  @Column({ nullable: true })
  description: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
