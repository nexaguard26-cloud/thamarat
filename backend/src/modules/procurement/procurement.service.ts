import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Procurement } from './entities/procurement.entity';

@Injectable()
export class ProcurementService {
  constructor(
    @InjectRepository(Procurement)
    private procurementRepository: Repository<Procurement>,
  ) {}

  async findAll(options?: { status?: string; procurementType?: string }) {
    const queryBuilder = this.procurementRepository.createQueryBuilder('procurement');

    if (options?.status) {
      queryBuilder.andWhere('procurement.status = :status', { status: options.status });
    }
    if (options?.procurementType) {
      queryBuilder.andWhere('procurement.procurement_type = :procurementType', { procurementType: options.procurementType });
    }

    return queryBuilder.orderBy('procurement.created_at', 'DESC').getMany();
  }

  async findOne(id: string): Promise<Procurement> {
    const procurement = await this.procurementRepository.findOne({ where: { id } });
    if (!procurement) {
      throw new NotFoundException(`Procurement with ID ${id} not found`);
    }
    return procurement;
  }

  async create(data: Partial<Procurement>): Promise<Procurement> {
    const lastProcurement = await this.procurementRepository.find({
      order: { created_at: 'DESC' },
      take: 1,
    });
    const procurementSeq = lastProcurement.length > 0
      ? parseInt(lastProcurement[0].procurement_number.split('-').pop() || '0') + 1
      : 1;
    const procurementNumber = `PROC-${new Date().getFullYear()}-${String(procurementSeq).padStart(4, '0')}`;

    const procurement = this.procurementRepository.create({
      ...data,
      procurement_number: procurementNumber,
    });
    return this.procurementRepository.save(procurement);
  }

  async update(id: string, data: Partial<Procurement>): Promise<Procurement> {
    const procurement = await this.findOne(id);
    Object.assign(procurement, data);
    return this.procurementRepository.save(procurement);
  }

  async remove(id: string): Promise<void> {
    const procurement = await this.findOne(id);
    await this.procurementRepository.remove(procurement);
  }
}
