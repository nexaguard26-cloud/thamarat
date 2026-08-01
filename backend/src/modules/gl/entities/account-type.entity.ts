import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Account } from './account.entity';

@Entity('account_types')
export class AccountType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ name: 'name_ar', nullable: true })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ nullable: true })
  category: string;

  @Column({ name: 'normal_balance', nullable: true })
  normal_balance: string;

  @Column({ name: 'display_order', default: 0 })
  display_order: number;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @OneToMany(() => Account, (account) => account.account_type)
  accounts: Account[];
}
