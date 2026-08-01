import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Fund } from './entities/fund.entity';
import { Donor } from './entities/donor.entity';
import { FundingAgreement } from './entities/funding-agreement.entity';

@Injectable()
export class FundAccountingService {
  constructor(
    @InjectRepository(Fund)
    private fundRepository: Repository<Fund>,
    @InjectRepository(Donor)
    private donorRepository: Repository<Donor>,
    @InjectRepository(FundingAgreement)
    private agreementRepository: Repository<FundingAgreement>,
  ) {}

  // Funds
  async findAllFunds(options?: { status?: string; fundType?: string }) {
    const queryBuilder = this.fundRepository
      .createQueryBuilder('fund')
      .leftJoinAndSelect('fund.funding_agreement', 'agreement')
      .leftJoinAndSelect('agreement.donor', 'donor');

    if (options?.status) {
      queryBuilder.andWhere('fund.status = :status', { status: options.status });
    }
    if (options?.fundType) {
      queryBuilder.andWhere('fund.fund_type = :fundType', { fundType: options.fundType });
    }

    return queryBuilder.orderBy('fund.created_at', 'DESC').getMany();
  }

  async findFund(id: string): Promise<Fund> {
    const fund = await this.fundRepository.findOne({
      where: { id },
      relations: ['funding_agreement', 'funding_agreement.donor'],
    });
    if (!fund) {
      throw new NotFoundException(`Fund with ID ${id} not found`);
    }
    return fund;
  }

  async createFund(data: Partial<Fund>): Promise<Fund> {
    // Generate fund number
    const lastFund = await this.fundRepository.find({
      order: { created_at: 'DESC' },
      take: 1,
    });
    const fundSeq = lastFund.length > 0
      ? parseInt(lastFund[0].fund_number.split('-').pop() || '0') + 1
      : 1;
    const fundNumber = `FUND-${new Date().getFullYear()}-${String(fundSeq).padStart(4, '0')}`;

    const fund = this.fundRepository.create({
      ...data,
      fund_number: fundNumber,
      available_amount: data.total_amount,
    });
    return this.fundRepository.save(fund);
  }

  async updateFund(id: string, data: Partial<Fund>): Promise<Fund> {
    const fund = await this.findFund(id);
    Object.assign(fund, data);
    return this.fundRepository.save(fund);
  }

  async updateFundBalance(id: string, spentAmount?: number, committedAmount?: number) {
    const fund = await this.findFund(id);
    
    if (spentAmount !== undefined) {
      fund.spent_amount = spentAmount;
    }
    if (committedAmount !== undefined) {
      fund.committed_amount = committedAmount;
    }
    
    fund.available_amount = Number(fund.total_amount) - Number(fund.committed_amount) - Number(fund.spent_amount);
    
    return this.fundRepository.save(fund);
  }

  // Donors
  async findAllDonors(options?: { isActive?: boolean }) {
    const where: any = {};
    if (options?.isActive !== undefined) {
      where.is_active = options.isActive;
    }
    return this.donorRepository.find({ where, order: { name_ar: 'ASC' } });
  }

  async findDonor(id: string): Promise<Donor> {
    const donor = await this.donorRepository.findOne({ where: { id } });
    if (!donor) {
      throw new NotFoundException(`Donor with ID ${id} not found`);
    }
    return donor;
  }

  async createDonor(data: Partial<Donor>): Promise<Donor> {
    const donor = this.donorRepository.create(data);
    return this.donorRepository.save(donor);
  }

  // Funding Agreements
  async findAllAgreements(options?: { status?: string; donorId?: string }) {
    const queryBuilder = this.agreementRepository
      .createQueryBuilder('agreement')
      .leftJoinAndSelect('agreement.donor', 'donor')
      .leftJoinAndSelect('agreement.funds', 'funds');

    if (options?.status) {
      queryBuilder.andWhere('agreement.status = :status', { status: options.status });
    }
    if (options?.donorId) {
      queryBuilder.andWhere('agreement.donor_id = :donorId', { donorId: options.donorId });
    }

    return queryBuilder.orderBy('agreement.start_date', 'DESC').getMany();
  }

  async findAgreement(id: string): Promise<FundingAgreement> {
    const agreement = await this.agreementRepository.findOne({
      where: { id },
      relations: ['donor', 'funds'],
    });
    if (!agreement) {
      throw new NotFoundException(`Funding Agreement with ID ${id} not found`);
    }
    return agreement;
  }

  async createAgreement(data: Partial<FundingAgreement>): Promise<FundingAgreement> {
    // Generate agreement number
    const lastAgreement = await this.agreementRepository.find({
      order: { created_at: 'DESC' },
      take: 1,
    });
    const agreementSeq = lastAgreement.length > 0
      ? parseInt(lastAgreement[0].agreement_number.split('-').pop() || '0') + 1
      : 1;
    const agreementNumber = `AGR-${new Date().getFullYear()}-${String(agreementSeq).padStart(4, '0')}`;

    const agreement = this.agreementRepository.create({
      ...data,
      agreement_number: agreementNumber,
    });
    return this.agreementRepository.save(agreement);
  }

  // Fund Utilization Report
  async getFundUtilization(fundId?: string) {
    const queryBuilder = this.fundRepository
      .createQueryBuilder('fund')
      .leftJoinAndSelect('fund.funding_agreement', 'agreement')
      .leftJoinAndSelect('agreement.donor', 'donor');

    if (fundId) {
      queryBuilder.andWhere('fund.id = :fundId', { fundId });
    }

    const funds = await queryBuilder.getMany();

    return funds.map((fund) => ({
      id: fund.id,
      fund_number: fund.fund_number,
      name_ar: fund.name_ar,
      name_en: fund.name_en,
      fund_type: fund.fund_type,
      donor: fund.funding_agreement?.donor?.name_ar || 'N/A',
      total_amount: fund.total_amount,
      committed_amount: fund.committed_amount,
      spent_amount: fund.spent_amount,
      available_amount: fund.available_amount,
      utilization_rate: ((Number(fund.spent_amount) / Number(fund.total_amount)) * 100).toFixed(2),
      commitment_rate: ((Number(fund.committed_amount) / Number(fund.total_amount)) * 100).toFixed(2),
      currency: fund.currency,
      start_date: fund.start_date,
      end_date: fund.end_date,
      status: fund.status,
    }));
  }
}
