import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', nullable: true })
  user_id: string;

  @Column()
  action: string; // 'create', 'update', 'delete', 'login', 'logout'

  @Column({ name: 'entity_type' })
  entity_type: string;

  @Column({ name: 'entity_id', nullable: true })
  entity_id: string;

  @Column({ name: 'old_values', type: 'jsonb', nullable: true })
  old_values: any;

  @Column({ name: 'new_values', type: 'jsonb', nullable: true })
  new_values: any;

  @Column({ name: 'ip_address', nullable: true })
  ip_address: string;

  @Column({ name: 'user_agent', type: 'text', nullable: true })
  user_agent: string;

  @Column({ name: 'device_info', type: 'jsonb', nullable: true })
  device_info: any;

  @Column({ name: 'session_id', nullable: true })
  session_id: string;

  @Column({ length: 64, nullable: true })
  checksum: string; // SHA-256 hash for integrity verification

  @Index()
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;
}
