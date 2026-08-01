import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JournalEntry } from './entities/journal-entry.entity';
import { Account } from './entities/account.entity';

@Injectable()
export class FinancialReportsService {
  constructor(
    @InjectRepository(JournalEntry)
    private entryRepository: Repository<JournalEntry>,
    @InjectRepository(Account)
    private accountRepository: Repository<Account>,
  ) {}

  /**
   * Balance Sheet / Statement of Financial Position
   * Compatible with IPSAS 1
   */
  async getBalanceSheet(asOfDate: Date, fundId?: string) {
    // Get all asset accounts
    const assets = await this.getAccountsByType('asset', asOfDate, fundId);
    const liabilities = await this.getAccountsByType('liability', asOfDate, fundId);
    const equity = await this.getAccountsByType('equity', asOfDate, fundId);

    const totalAssets = assets.reduce((sum, acc) => sum + acc.balance, 0);
    const totalLiabilities = liabilities.reduce((sum, acc) => sum + Math.abs(acc.balance), 0);
    const totalEquity = equity.reduce((sum, acc) => sum + Math.abs(acc.balance), 0);

    return {
      report_date: asOfDate,
      assets: {
        items: assets,
        total: totalAssets,
      },
      liabilities: {
        items: liabilities,
        total: totalLiabilities,
      },
      equity: {
        items: equity,
        total: totalEquity,
      },
      totals: {
        total_liabilities_and_equity: totalLiabilities + totalEquity,
        check_balance: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01,
      },
    };
  }

  /**
   * Income Statement / Statement of Financial Performance
   * Compatible with IPSAS 1
   */
  async getIncomeStatement(startDate: Date, endDate: Date, fundId?: string) {
    const revenues = await this.getAccountsByTypeRange(
      ['revenue', 'income'],
      startDate,
      endDate,
      fundId,
    );
    const expenses = await this.getAccountsByTypeRange(
      ['expense', 'cost'],
      startDate,
      endDate,
      fundId,
    );

    const totalRevenues = revenues.reduce((sum, acc) => sum + Math.abs(acc.period_balance), 0);
    const totalExpenses = expenses.reduce((sum, acc) => sum + Math.abs(acc.period_balance), 0);
    const netSurplus = totalRevenues - totalExpenses;

    return {
      period_start: startDate,
      period_end: endDate,
      revenues: {
        items: revenues,
        total: totalRevenues,
      },
      expenses: {
        items: expenses,
        total: totalExpenses,
      },
      result: {
        net_surplus: netSurplus,
        is_deficit: netSurplus < 0,
      },
    };
  }

  /**
   * Cash Flow Statement
   * Compatible with IPSAS 2
   */
  async getCashFlowStatement(startDate: Date, endDate: Date, fundId?: string) {
    // Get cash and bank accounts
    const cashAccounts = await this.accountRepository.find({
      where: { is_active: true },
    });

    const cashFlows = {
      operating: 0,
      investing: 0,
      financing: 0,
    };

    // Calculate cash flows from journal entries
    const entries = await this.entryRepository
      .createQueryBuilder('entry')
      .leftJoinAndSelect('entry.account', 'account')
      .where('entry.status = :status', { status: 'posted' })
      .andWhere('entry.entry_date >= :startDate', { startDate })
      .andWhere('entry.entry_date <= :endDate', { endDate })
      .andWhere('entry.account_id IN (:...cashAccountIds)', {
        cashAccountIds: cashAccounts.map((a) => a.id),
      })
      .getMany();

    for (const entry of entries) {
      // Simple classification based on account type
      const accountType = entry.account?.account_type?.name || '';
      
      if (accountType.includes('cash') || accountType.includes('bank')) {
        cashFlows.operating +=
          Number(entry.debit_amount) - Number(entry.credit_amount);
      }
    }

    const openingBalance = await this.getOpeningBalance(startDate, cashAccounts, fundId);
    const closingBalance = openingBalance + cashFlows.operating;

    return {
      period_start: startDate,
      period_end: endDate,
      opening_balance: openingBalance,
      cash_flows: cashFlows,
      closing_balance: closingBalance,
      net_change: closingBalance - openingBalance,
    };
  }

  /**
   * Statement of Changes in Net Assets
   * Compatible with IPSAS 1
   */
  async getStatementOfChangesInNetAssets(
    startDate: Date,
    endDate: Date,
    fundId?: string,
  ) {
    const incomeStatement = await this.getIncomeStatement(startDate, endDate, fundId);

    return {
      period_start: startDate,
      period_end: endDate,
      beginning_net_assets: 0, // Calculate from prior period
      additions: {
        contributions: 0,
        gains: incomeStatement.result.net_surplus > 0 ? incomeStatement.result.net_surplus : 0,
      },
      deductions: {
        losses: incomeStatement.result.net_surplus < 0 ? Math.abs(incomeStatement.result.net_surplus) : 0,
      },
      ending_net_assets: incomeStatement.result.net_surplus,
    };
  }

  /**
   * Fund Utilization Report
   */
  async getFundUtilizationReport(fundId: string, asOfDate: Date) {
    const query = `
      SELECT 
        f.id as fund_id,
        f.fund_number,
        f.name_ar,
        f.fund_type,
        f.total_amount,
        f.available_amount,
        f.committed_amount,
        f.spent_amount,
        COALESCE(SUM(CASE WHEN je.debit_amount > 0 THEN je.debit_amount ELSE 0 END), 0) as total_debits,
        COALESCE(SUM(CASE WHEN je.credit_amount > 0 THEN je.credit_amount ELSE 0 END), 0) as total_credits
      FROM funds f
      LEFT JOIN journal_entries je ON f.id = je.fund_id 
        AND je.status = 'posted'
        AND je.entry_date <= $1
      WHERE f.id = $2
      GROUP BY f.id, f.fund_number, f.name_ar, f.fund_type, 
               f.total_amount, f.available_amount, f.committed_amount, f.spent_amount
    `;

    const result = await this.entryRepository.query(query, [asOfDate, fundId]);

    if (result.length === 0) {
      return null;
    }

    const fund = result[0];
    return {
      fund_id: fund.fund_id,
      fund_number: fund.fund_number,
      name_ar: fund.name_ar,
      fund_type: fund.fund_type,
      total_allocated: parseFloat(fund.total_amount),
      committed: parseFloat(fund.committed_amount),
      spent: parseFloat(fund.spent_amount),
      available: parseFloat(fund.available_amount),
      utilization_percentage:
        (parseFloat(fund.spent_amount) / parseFloat(fund.total_amount)) * 100,
      commitment_percentage:
        (parseFloat(fund.committed_amount) / parseFloat(fund.total_amount)) * 100,
    };
  }

  private async getAccountsByType(
    type: string,
    asOfDate: Date,
    fundId?: string,
  ): Promise<any[]> {
    const accountType = await this.accountRepository.query(`
      SELECT id FROM account_types WHERE name = $1 OR name LIKE $2
    `, [type, `%${type}%`]);

    if (accountType.length === 0) {
      return [];
    }

    const typeIds = accountType.map((t) => t.id);

    const query = `
      SELECT 
        a.id,
        a.code,
        a.name_ar,
        a.name_en,
        COALESCE(SUM(je.debit_amount), 0) as total_debit,
        COALESCE(SUM(je.credit_amount), 0) as total_credit,
        COALESCE(SUM(je.debit_amount) - SUM(je.credit_amount), 0) as balance
      FROM accounts a
      LEFT JOIN journal_entries je ON a.id = je.account_id 
        AND je.status = 'posted'
        AND je.entry_date <= $1
        ${fundId ? 'AND je.fund_id = $3' : ''}
      WHERE a.account_type_id IN ($2)
        AND a.is_active = true
      GROUP BY a.id, a.code, a.name_ar, a.name_en
      ORDER BY a.code
    `;

    const params = fundId ? [asOfDate, typeIds, fundId] : [asOfDate, typeIds];
    return this.accountRepository.query(query, params);
  }

  private async getAccountsByTypeRange(
    types: string[],
    startDate: Date,
    endDate: Date,
    fundId?: string,
  ): Promise<any[]> {
    const typePlaceholders = types.map((_, i) => `$${i + 2}`).join(', ');

    const query = `
      SELECT 
        a.id,
        a.code,
        a.name_ar,
        a.name_en,
        COALESCE(SUM(je.debit_amount), 0) as total_debit,
        COALESCE(SUM(je.credit_amount), 0) as total_credit,
        COALESCE(SUM(je.credit_amount) - SUM(je.debit_amount), 0) as period_balance
      FROM accounts a
      LEFT JOIN journal_entries je ON a.id = je.account_id 
        AND je.status = 'posted'
        AND je.entry_date >= $1
        AND je.entry_date <= $2
        ${fundId ? 'AND je.fund_id = $4' : ''}
      WHERE a.account_type_id IN (
        SELECT id FROM account_types WHERE name IN (${typePlaceholders})
      )
      AND a.is_active = true
      GROUP BY a.id, a.code, a.name_ar, a.name_en
      ORDER BY a.code
    `;

    const params = fundId ? [startDate, endDate, ...types, fundId] : [startDate, endDate, ...types];
    return this.accountRepository.query(query, params);
  }

  private async getOpeningBalance(
    date: Date,
    accounts: Account[],
    fundId?: string,
  ): Promise<number> {
    const accountIds = accounts.map((a) => a.id);
    if (accountIds.length === 0) return 0;

    const query = `
      SELECT 
        COALESCE(SUM(je.debit_amount) - SUM(je.credit_amount), 0) as balance
      FROM journal_entries je
      WHERE je.account_id IN ($2)
        AND je.status = 'posted'
        AND je.entry_date < $1
        ${fundId ? 'AND je.fund_id = $3' : ''}
    `;

    const params = fundId ? [date, accountIds, fundId] : [date, accountIds];
    const result = await this.entryRepository.query(query, params);

    return result.length > 0 ? parseFloat(result[0].balance) : 0;
  }
}
