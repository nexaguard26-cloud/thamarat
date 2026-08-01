import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'employee_number', unique: true })
  employee_number: string;

  @Column({ name: 'first_name_ar' })
  first_name_ar: string;

  @Column({ name: 'first_name_en', nullable: true })
  first_name_en: string;

  @Column({ name: 'last_name_ar' })
  last_name_ar: string;

  @Column({ name: 'last_name_en', nullable: true })
  last_name_en: string;

  @Column({ name: 'name_ar' })
  name_ar: string;

  @Column({ name: 'name_en', nullable: true })
  name_en: string;

  @Column({ name: 'email', unique: true })
  email: string;

  @Column({ name: 'phone', nullable: true })
  phone: string;

  @Column({ name: 'department_id', nullable: true })
  department_id: string;

  @Column({ name: 'position' })
  position: string;

  @Column({ name: 'hire_date', type: 'date' })
  hire_date: Date;

  @Column({ name: 'termination_date', type: 'date', nullable: true })
  termination_date: Date;

  @Column({ name: 'salary', type: 'decimal', precision: 18, scale: 2, nullable: true })
  salary: number;

  @Column({ default: 'active' })
  status: string; // 'active', 'on_leave', 'terminated'

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;
}
