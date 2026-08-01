import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In } from 'typeorm';
import { Account } from './entities/account.entity';
import { AccountType } from './entities/account-type.entity';

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(Account)
    private accountRepository: Repository<Account>,
    @InjectRepository(AccountType)
    private accountTypeRepository: Repository<AccountType>,
  ) {}

  async findAll(options?: {
    search?: string;
    typeId?: string;
    parentId?: string;
    isActive?: boolean;
    level?: number;
  }) {
    const queryBuilder = this.accountRepository
      .createQueryBuilder('account')
      .leftJoinAndSelect('account.account_type', 'accountType')
      .leftJoinAndSelect('account.parent', 'parent');

    if (options?.search) {
      queryBuilder.andWhere(
        '(account.code LIKE :search OR account.name_ar LIKE :search OR account.name_en LIKE :search)',
        { search: `%${options.search}%` },
      );
    }

    if (options?.typeId) {
      queryBuilder.andWhere('account.account_type_id = :typeId', { typeId: options.typeId });
    }

    if (options?.parentId !== undefined) {
      if (options.parentId === null) {
        queryBuilder.andWhere('account.parent_id IS NULL');
      } else {
        queryBuilder.andWhere('account.parent_id = :parentId', { parentId: options.parentId });
      }
    }

    if (options?.isActive !== undefined) {
      queryBuilder.andWhere('account.is_active = :isActive', { isActive: options.isActive });
    }

    if (options?.level !== undefined) {
      queryBuilder.andWhere('account.level = :level', { level: options.level });
    }

    return queryBuilder
      .orderBy('account.code', 'ASC')
      .getMany();
  }

  async findOne(id: string): Promise<Account> {
    const account = await this.accountRepository.findOne({
      where: { id },
      relations: ['account_type', 'parent', 'children'],
    });

    if (!account) {
      throw new NotFoundException(`Account with ID ${id} not found`);
    }

    return account;
  }

  async findByCode(code: string): Promise<Account | null> {
    return this.accountRepository.findOne({
      where: { code },
      relations: ['account_type'],
    });
  }

  async getAccountTree() {
    const rootAccounts = await this.accountRepository.find({
      where: { parent_id: null as any },
      relations: ['account_type'],
      order: { code: 'ASC' },
    });

    const buildTree = async (parent: Account): Promise<any> => {
      const children = await this.accountRepository.find({
        where: { parent_id: parent.id },
        relations: ['account_type'],
        order: { code: 'ASC' },
      });

      return {
        ...parent,
        children: await Promise.all(children.map((child) => buildTree(child))),
      };
    };

    return Promise.all(rootAccounts.map((account) => buildTree(account)));
  }

  async create(data: Partial<Account>): Promise<Account> {
    // Set level based on parent
    if (data.parent_id) {
      const parent = await this.findOne(data.parent_id);
      data.level = parent.level + 1;
    } else {
      data.level = 0;
    }

    const account = this.accountRepository.create(data);
    return this.accountRepository.save(account);
  }

  async update(id: string, data: Partial<Account>): Promise<Account> {
    const account = await this.findOne(id);

    // If changing parent, update level
    if (data.parent_id && data.parent_id !== account.parent_id) {
      const newParent = await this.findOne(data.parent_id);
      data.level = newParent.level + 1;
    }

    Object.assign(account, data);
    return this.accountRepository.save(account);
  }

  async remove(id: string): Promise<void> {
    const account = await this.findOne(id);

    // Check if account has children
    const children = await this.accountRepository.count({
      where: { parent_id: id },
    });

    if (children > 0) {
      throw new Error('Cannot delete account with sub-accounts');
    }

    await this.accountRepository.remove(account);
  }

  // Account Types
  async findAllTypes() {
    return this.accountTypeRepository.find({
      order: { display_order: 'ASC' },
    });
  }

  async getAccountsByType(typeId: string) {
    return this.accountRepository.find({
      where: { account_type_id: typeId, is_active: true },
      order: { code: 'ASC' },
    });
  }

  async getAccountsByTypes(types: string[]) {
    const accountTypes = await this.accountTypeRepository.find({
      where: { name: In(types) },
    });

    const typeIds = accountTypes.map((t) => t.id);

    return this.accountRepository.find({
      where: { account_type_id: In(typeIds), is_active: true },
      order: { code: 'ASC' },
    });
  }
}
