import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('inventories')
export class Inventory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'item_number', unique: true })
  item_number: string;

  @Column({ name: 'name_ar' })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ name: 'category' })
  category: string; // 'raw_materials', 'finished_goods', 'supplies', 'equipment'

  @Column({ name: 'quantity', type: 'decimal', precision: 18, scale: 2, default: 0 })
  quantity: number;

  @Column({ name: 'unit' })
  unit: string; // 'pcs', 'kg', 'liters', etc.

  @Column({ name: 'unit_cost', type: 'decimal', precision: 18, scale: 2, default: 0 })
  unit_cost: number;

  @Column({ name: 'total_value', type: 'decimal', precision: 18, scale: 2, default: 0 })
  total_value: number;

  @Column({ name: 'reorder_level', type: 'decimal', precision: 18, scale: 2, nullable: true })
  reorder_level: number;

  @Column({ name: 'warehouse_id', nullable: true })
  warehouse_id: string;

  @Column({ default: 'active' })
  status: string;

  @Column({ nullable: true })
  description: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
