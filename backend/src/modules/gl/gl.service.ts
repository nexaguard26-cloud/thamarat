import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Between, IsNull } from 'typeorm';
import { JournalBatch } from './entities/journal-batch.entity';
import { JournalEntry } from './entities/journal-entry.entity';
import { CreateBatchDto } from './dto/create-batch.dto';
import { CreateEntryDto } from './dto/create-entry.dto';

@Injectable()
export class GLService {
  constructor(
    @InjectRepository(JournalBatch)
    private batchRepository: Repository<JournalBatch>,
    @InjectRepository(JournalEntry)
    private entryRepository: Repository<JournalEntry>,
    private dataSource: DataSource,
  ) {}

  async createBatch(createBatchDto: CreateBatchDto, userId: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Generate batch number
      const lastBatch = await this.batchRepository.find({
        order: { created_at: 'DESC' },
        take: 1,
      });
      const batchSeq = lastBatch.length > 0
        ? parseInt(lastBatch[0].batch_number.split('-').pop() || '0') + 1
        : 1;
      const batchNumber = `BATCH-${new Date().getFullYear()}-${String(batchSeq).padStart(6, '0')}`;

      const batch = this.batchRepository.create({
        ...createBatchDto,
        batch_number: batchNumber,
        created_by: userId,
        status: 'draft',
      });

      const savedBatch = await queryRunner.manager.save(batch);
      await queryRunner.commitTransaction();

      return savedBatch;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async createEntry(createEntryDto: CreateEntryDto, userId: string) {
    // Validate batch exists and is draft
    const batch = await this.batchRepository.findOne({
      where: { id: createEntryDto.batch_id },
    });

    if (!batch) {
      throw new NotFoundException('Batch not found');
    }

    if (batch.status !== 'draft') {
      throw new BadRequestException('Cannot add entries to a posted batch');
    }

    // Generate entry number if not provided
    let entryNumber = createEntryDto.entry_number;
    if (!entryNumber) {
      const lastEntry = await this.entryRepository.find({
        where: { batch_id: batch.id },
        order: { created_at: 'DESC' },
        take: 1,
      });
      const entrySeq = lastEntry.length > 0
        ? parseInt(lastEntry[0].entry_number.split('-').pop() || '0') + 1
        : 1;
      entryNumber = `${batch.batch_number}-${String(entrySeq).padStart(4, '0')}`;
    }

    const entry = this.entryRepository.create({
      ...createEntryDto,
      entry_number: entryNumber,
      created_by: userId,
    });

    return this.entryRepository.save(entry);
  }

  async createJournalEntry(
    batchData: Partial<JournalBatch>,
    entries: CreateEntryDto[],
    userId: string,
  ) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Validate double-entry
      const totalDebit = entries.reduce((sum, e) => sum + (e.debit_amount || 0), 0);
      const totalCredit = entries.reduce((sum, e) => sum + (e.credit_amount || 0), 0);

      if (Math.abs(totalDebit - totalCredit) > 0.01) {
        throw new BadRequestException(
          `Journal entry must balance. Debit: ${totalDebit}, Credit: ${totalCredit}`,
        );
      }

      // Generate batch number
      const lastBatch = await this.batchRepository.find({
        order: { created_at: 'DESC' },
        take: 1,
      });
      const batchSeq = lastBatch.length > 0
        ? parseInt(lastBatch[0].batch_number.split('-').pop() || '0') + 1
        : 1;
      const batchNumber = `JE-${new Date().getFullYear()}-${String(batchSeq).padStart(6, '0')}`;

      // Create batch
      const batch = this.batchRepository.create({
        ...batchData,
        batch_number: batchNumber,
        created_by: userId,
        status: 'draft',
      });

      const savedBatch = await queryRunner.manager.save(batch);

      // Create entries
      for (let i = 0; i < entries.length; i++) {
        const entryDto = entries[i];
        const entryNumber = `${batchNumber}-${String(i + 1).padStart(4, '0')}`;

        const entry = this.entryRepository.create({
          ...entryDto,
          batch_id: savedBatch.id,
          entry_number: entryNumber,
          created_by: userId,
        });

        await queryRunner.manager.save(entry);
      }

      await queryRunner.commitTransaction();

      // Return complete batch with entries
      return this.batchRepository.findOne({
        where: { id: savedBatch.id },
        relations: ['entries'],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async postBatch(batchId: string, userId: string) {
    const batch = await this.batchRepository.findOne({
      where: { id: batchId },
      relations: ['entries'],
    });

    if (!batch) {
      throw new NotFoundException('Batch not found');
    }

    if (batch.status === 'posted') {
      throw new BadRequestException('Batch already posted');
    }

    if (!batch.entries || batch.entries.length === 0) {
      throw new BadRequestException('Cannot post empty batch');
    }

    // Validate all entries balance
    const totalDebit = batch.entries.reduce((sum, e) => sum + Number(e.debit_amount), 0);
    const totalCredit = batch.entries.reduce((sum, e) => sum + Number(e.credit_amount), 0);

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      throw new BadRequestException(
        `Batch does not balance. Debit: ${totalDebit}, Credit: ${totalCredit}`,
      );
    }

    batch.status = 'posted';
    batch.posted_by = userId;
    batch.posted_at = new Date();

    return this.batchRepository.save(batch);
  }

  async reverseBatch(batchId: string, reversalDate: Date, userId: string) {
    const originalBatch = await this.batchRepository.findOne({
      where: { id: batchId },
      relations: ['entries'],
    });

    if (!originalBatch) {
      throw new NotFoundException('Batch not found');
    }

    if (originalBatch.status !== 'posted') {
      throw new BadRequestException('Can only reverse posted batches');
    }

    if (originalBatch.is_reversal) {
      throw new BadRequestException('Cannot reverse a reversal entry');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Generate reversal batch number
      const lastBatch = await this.batchRepository.find({
        order: { created_at: 'DESC' },
        take: 1,
      });
      const batchSeq = lastBatch.length > 0
        ? parseInt(lastBatch[0].batch_number.split('-').pop() || '0') + 1
        : 1;
      const batchNumber = `REV-${new Date().getFullYear()}-${String(batchSeq).padStart(6, '0')}`;

      // Create reversal batch
      const reversalBatch = this.batchRepository.create({
        batch_number: batchNumber,
        batch_date: reversalDate,
        description_ar: `إلغاء القيد رقم ${originalBatch.batch_number}`,
        description_en: `Reversal of batch ${originalBatch.batch_number}`,
        source_type: 'reversal',
        source_reference: originalBatch.batch_number,
        status: 'posted',
        posted_by: userId,
        posted_at: new Date(),
        is_reversal: true,
        original_batch_id: originalBatch.id,
        created_by: userId,
      });

      const savedBatch = await queryRunner.manager.save(reversalBatch);

      // Create reversal entries (swap debit and credit)
      for (const originalEntry of originalBatch.entries) {
        const reversalEntry = this.entryRepository.create({
          batch_id: savedBatch.id,
          entry_number: `${batchNumber}-${originalEntry.entry_number.split('-').pop()}`,
          entry_date: reversalDate,
          description_ar: `إلغاء: ${originalEntry.description_ar}`,
          description_en: `Reversal: ${originalEntry.description_en}`,
          account_id: originalEntry.account_id,
          fund_id: originalEntry.fund_id,
          project_id: originalEntry.project_id,
          debit_amount: originalEntry.credit_amount,
          credit_amount: originalEntry.debit_amount,
          currency: originalEntry.currency,
          exchange_rate: originalEntry.exchange_rate,
          line_memo: originalEntry.line_memo,
          source_type: 'reversal',
          source_id: originalEntry.id,
          status: 'posted',
          created_by: userId,
        });

        await queryRunner.manager.save(reversalEntry);
      }

      await queryRunner.commitTransaction();

      return this.batchRepository.findOne({
        where: { id: savedBatch.id },
        relations: ['entries'],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getTrialBalance(startDate: Date, endDate: Date, fundId?: string) {
    const query = `
      SELECT 
        a.id as account_id,
        a.code as account_code,
        a.name_ar as account_name_ar,
        a.name_en as account_name_en,
        a.account_type_id,
        at.name as account_type_name,
        at.normal_balance,
        COALESCE(SUM(je.debit_amount), 0) as total_debit,
        COALESCE(SUM(je.credit_amount), 0) as total_credit,
        COALESCE(SUM(je.debit_amount) - SUM(je.credit_amount), 0) as balance
      FROM accounts a
      LEFT JOIN account_types at ON a.account_type_id = at.id
      LEFT JOIN journal_entries je ON a.id = je.account_id 
        AND je.status = 'posted'
        AND je.entry_date >= $1
        AND je.entry_date <= $2
        ${fundId ? 'AND je.fund_id = $4' : ''}
      WHERE a.is_active = true AND a.allows_transactions = true
      GROUP BY a.id, a.code, a.name_ar, a.name_en, a.account_type_id, at.name, at.normal_balance
      ORDER BY a.code
    `;

    const params = fundId ? [startDate, endDate, fundId] : [startDate, endDate];
    
    const results = await this.dataSource.query(query, params);

    // Calculate totals
    const totals = results.reduce(
      (acc, row) => ({
        totalDebit: acc.totalDebit + parseFloat(row.total_debit),
        totalCredit: acc.totalCredit + parseFloat(row.total_credit),
      }),
      { totalDebit: 0, totalCredit: 0 },
    );

    return {
      start_date: startDate,
      end_date: endDate,
      fund_id: fundId,
      accounts: results,
      totals,
      is_balanced: Math.abs(totals.totalDebit - totals.totalCredit) < 0.01,
    };
  }

  async getBatch(id: string) {
    return this.batchRepository.findOne({
      where: { id },
      relations: ['entries', 'entries.account', 'posted_user'],
    });
  }

  async findBatches(options: {
    status?: string;
    startDate?: Date;
    endDate?: Date;
    sourceType?: string;
    page?: number;
    limit?: number;
  }) {
    const where: any = {};
    if (options.status) where.status = options.status;
    if (options.sourceType) where.source_type = options.sourceType;

    const page = options.page || 1;
    const limit = options.limit || 20;
    const skip = (page - 1) * limit;

    const [batches, total] = await this.batchRepository.findAndCount({
      where,
      relations: ['entries', 'posted_user'],
      order: { batch_date: 'DESC', created_at: 'DESC' },
      skip,
      take: limit,
    });

    if (options.startDate && options.endDate) {
      return batches.filter(
        (b) =>
          new Date(b.batch_date) >= options.startDate! &&
          new Date(b.batch_date) <= options.endDate!,
      );
    }

    return {
      data: batches,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findEntries(options: {
    accountId?: string;
    fundId?: string;
    projectId?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  }) {
    const where: any = {};
    if (options.accountId) where.account_id = options.accountId;
    if (options.fundId) where.fund_id = options.fundId;
    if (options.projectId) where.project_id = options.projectId;

    const page = options.page || 1;
    const limit = options.limit || 50;

    const queryBuilder = this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.account', 'account')
      .leftJoinAndSelect('entry.batch', 'batch')
      .where('entry.status = :status', { status: 'posted' });

    if (options.accountId) {
      queryBuilder.andWhere('entry.account_id = :accountId', { accountId: options.accountId });
    }
    if (options.fundId) {
      queryBuilder.andWhere('entry.fund_id = :fundId', { fundId: options.fundId });
    }
    if (options.projectId) {
      queryBuilder.andWhere('entry.project_id = :projectId', { projectId: options.projectId });
    }
    if (options.startDate) {
      queryBuilder.andWhere('entry.entry_date >= :startDate', { startDate: options.startDate });
    }
    if (options.endDate) {
      queryBuilder.andWhere('entry.entry_date <= :endDate', { endDate: options.endDate });
    }

    const [entries, total] = await queryBuilder
      .orderBy('entry.entry_date', 'DESC')
      .addOrderBy('entry.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: entries,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
