import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payroll } from './entities/payroll.entity';

@Injectable()
export class PayrollService {
  constructor(
    @InjectRepository(Payroll)
    private payrollRepository: Repository<Payroll>,
  ) {}

  async findAll(options?: { employeeId?: string; status?: string }) {
    const queryBuilder = this.payrollRepository.createQueryBuilder('payroll');

    if (options?.employeeId) {
      queryBuilder.andWhere('payroll.employee_id = :employeeId', { employeeId: options.employeeId });
    }
    if (options?.status) {
      queryBuilder.andWhere('payroll.status = :status', { status: options.status });
    }

    return queryBuilder.orderBy('payroll.created_at', 'DESC').getMany();
  }

  async findOne(id: string): Promise<Payroll> {
    const payroll = await this.payrollRepository.findOne({ where: { id } });
    if (!payroll) {
      throw new NotFoundException(`Payroll with ID ${id} not found`);
    }
    return payroll;
  }

  async create(data: Partial<Payroll>): Promise<Payroll> {
    const lastPayroll = await this.payrollRepository.find({
      order: { created_at: 'DESC' },
      take: 1,
    });
    const payrollSeq = lastPayroll.length > 0
      ? parseInt(lastPayroll[0].payroll_number.split('-').pop() || '0') + 1
      : 1;
    const payrollNumber = `PAY-${new Date().getFullYear()}-${String(payrollSeq).padStart(4, '0')}`;

    const payroll = this.payrollRepository.create({
      ...data,
      payroll_number: payrollNumber,
    });
    return this.payrollRepository.save(payroll);
  }

  async update(id: string, data: Partial<Payroll>): Promise<Payroll> {
    const payroll = await this.findOne(id);
    Object.assign(payroll, data);
    return this.payrollRepository.save(payroll);
  }

  async remove(id: string): Promise<void> {
    const payroll = await this.findOne(id);
    await this.payrollRepository.remove(payroll);
  }
}
