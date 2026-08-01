import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Role } from '../../roles/entities/role.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash' })
  password_hash: string;

  @Column({ name: 'first_name_ar', nullable: true })
  first_name_ar: string;

  @Column({ name: 'first_name_en', nullable: true })
  first_name_en: string;

  @Column({ name: 'last_name_ar', nullable: true })
  last_name_ar: string;

  @Column({ name: 'last_name_en', nullable: true })
  last_name_en: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @Column({ name: 'email_verified_at', nullable: true })
  email_verified_at: Date;

  @Column({ name: 'last_login_at', nullable: true })
  last_login_at: Date;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @ManyToMany(() => Role, (role) => role.users, { eager: true })
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[];
}
