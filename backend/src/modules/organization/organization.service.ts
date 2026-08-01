import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
  ) {}

  async findAll() {
    return this.organizationRepository.find();
  }

  async findOne(id: string): Promise<Organization> {
    const org = await this.organizationRepository.findOne({ where: { id } });
    if (!org) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }
    return org;
  }

  async getCurrent(): Promise<Organization> {
    const org = await this.organizationRepository.findOne({ where: {} });
    if (!org) {
      throw new NotFoundException('No organization configured');
    }
    return org;
  }

  async create(data: Partial<Organization>): Promise<Organization> {
    const org = this.organizationRepository.create(data);
    return this.organizationRepository.save(org);
  }

  async update(id: string, data: Partial<Organization>): Promise<Organization> {
    const org = await this.findOne(id);
    Object.assign(org, data);
    return this.organizationRepository.save(org);
  }
}
