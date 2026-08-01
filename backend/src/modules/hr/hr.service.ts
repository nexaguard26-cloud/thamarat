import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './entities/employee.entity';

@Injectable()
export class HrService {
  constructor(
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
  ) {}

  async findAll(options?: { status?: string; departmentId?: string }) {
    const queryBuilder = this.employeeRepository.createQueryBuilder('employee');

    if (options?.status) {
      queryBuilder.andWhere('employee.status = :status', { status: options.status });
    }
    if (options?.departmentId) {
      queryBuilder.andWhere('employee.department_id = :departmentId', { departmentId: options.departmentId });
    }

    return queryBuilder.orderBy('employee.created_at', 'DESC').getMany();
  }

  async findOne(id: string): Promise<Employee> {
    const employee = await this.employeeRepository.findOne({ where: { id } });
    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }
    return employee;
  }

  async create(data: Partial<Employee>): Promise<Employee> {
    const lastEmployee = await this.employeeRepository.find({
      order: { created_at: 'DESC' },
      take: 1,
    });
    const empSeq = lastEmployee.length > 0
      ? parseInt(lastEmployee[0].employee_number.split('-').pop() || '0') + 1
      : 1;
    const employeeNumber = `EMP-${new Date().getFullYear()}-${String(empSeq).padStart(4, '0')}`;

    const employee = this.employeeRepository.create({
      ...data,
      employee_number: employeeNumber,
    });
    return this.employeeRepository.save(employee);
  }

  async update(id: string, data: Partial<Employee>): Promise<Employee> {
    const employee = await this.findOne(id);
    Object.assign(employee, data);
    return this.employeeRepository.save(employee);
  }

  async remove(id: string): Promise<void> {
    const employee = await this.findOne(id);
    await this.employeeRepository.remove(employee);
  }
}
