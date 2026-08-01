import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Budget } from './entities/budget.entity';

@Injectable()
export class BudgetService {
  constructor(
    @InjectRepository(Budget)
    private budgetRepository: Repository<Budget>,
  ) {}

  async findAll(options?: { fiscalYear?: string; status?: string }) {
    const queryBuilder = this.budgetRepository.createQueryBuilder('budget');

    if (options?.fiscalYear) {
      queryBuilder.andWhere('budget.fiscal_year = :fiscalYear', { fiscalYear: options.fiscalYear });
    }
    if (options?.status) {
      queryBuilder.andWhere('budget.status = :status', { status: options.status });
    }

    return queryBuilder.orderBy('budget.created_at', 'DESC').getMany();
  }

  async findOne(id: string): Promise<Budget> {
    const budget = await this.budgetRepository.findOne({ where: { id } });
    if (!budget) {
      throw new NotFoundException(`Budget with ID ${id} not found`);
    }
    return budget;
  }

  async create(data: Partial<Budget>): Promise<Budget> {
    const lastBudget = await this.budgetRepository.find({
      order: { created_at: 'DESC' },
      take: 1,
    });
    const budgetSeq = lastBudget.length > 0
      ? parseInt(lastBudget[0].budget_number.split('-').pop() || '0') + 1
      : 1;
    const budgetNumber = `BUD-${new Date().getFullYear()}-${String(budgetSeq).padStart(4, '0')}`;

    const budget = this.budgetRepository.create({
      ...data,
      budget_number: budgetNumber,
    });
    return this.budgetRepository.save(budget);
  }

  async update(id: string, data: Partial<Budget>): Promise<Budget> {
    const budget = await this.findOne(id);
    Object.assign(budget, data);
    return this.budgetRepository.save(budget);
  }

  async remove(id: string): Promise<void> {
    const budget = await this.findOne(id);
    await this.budgetRepository.remove(budget);
  }
}
