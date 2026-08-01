import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { AccountType } from './account-type.entity';

@Entity('accounts')
export class Account {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'account_type_id', nullable: true })
  account_type_id: string;

  @ManyToOne(() => AccountType, (type) => type.accounts)
  @JoinColumn({ name: 'account_type_id' })
  account_type: AccountType;

  @Column({ name: 'parent_id', nullable: true })
  parent_id: string;

  @Column({ unique: true })
  code: string;

  @Column({ name: 'name_ar' })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: 0 })
  level: number;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ name: 'is_control_account', default: false })
  is_control_account: boolean;

  @Column({ name: 'allows_transactions', default: true })
  allows_transactions: boolean;

  @Column({ name: 'tax_rate', type: 'decimal', precision: 5, scale: 2, nullable: true })
  tax_rate: number;

  @Column({ name: 'fund_type', nullable: true })
  fund_type: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @OneToMany(() => Account, (account) => account.parent_id)
  children: Account[];
}
