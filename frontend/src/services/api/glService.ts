import apiClient from './apiClient';

// Types
export interface JournalEntry {
  id: string;
  batch_id: string;
  entry_number: string;
  entry_date: string;
  description: string;
  status: 'draft' | 'posted' | 'reversed';
  fund_id?: string;
  created_by: string;
  created_at: string;
  lines: JournalEntryLine[];
}

export interface JournalEntryLine {
  id: string;
  account_id: string;
  account_code?: string;
  account_name?: string;
  description?: string;
  debit_amount: number;
  credit_amount: number;
  fund_id?: string;
  project_id?: string;
}

export interface Account {
  id: string;
  code: string;
  name_ar: string;
  name_en: string;
  account_type_id: string;
  account_type?: string;
  parent_id?: string;
  level: number;
  is_active: boolean;
  is_control_account: boolean;
  allows_transactions: boolean;
}

export interface CreateEntryDto {
  batch_id?: string;
  entry_date: string;
  description: string;
  fund_id?: string;
  lines: {
    account_id: string;
    description?: string;
    debit_amount: number;
    credit_amount: number;
    fund_id?: string;
    project_id?: string;
  }[];
}

export interface TrialBalance {
  accounts: {
    code: string;
    name: string;
    debit_balance: number;
    credit_balance: number;
  }[];
  totals: {
    total_debit: number;
    total_credit: number;
  };
  as_of_date: string;
}

// API Functions
export const glService = {
  // Journal Entries
  getJournalEntries: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
    fundId?: string;
  }) => {
    const response = await apiClient.get('/gl/entries', { params });
    return response.data;
  },

  getJournalEntry: async (id: string) => {
    const response = await apiClient.get(`/gl/entries/${id}`);
    return response.data;
  },

  createJournalEntry: async (data: CreateEntryDto) => {
    const response = await apiClient.post('/gl/entries', data);
    return response.data;
  },

  updateJournalEntry: async (id: string, data: Partial<CreateEntryDto>) => {
    const response = await apiClient.put(`/gl/entries/${id}`, data);
    return response.data;
  },

  postJournalEntry: async (id: string) => {
    const response = await apiClient.post(`/gl/entries/${id}/post`);
    return response.data;
  },

  reverseJournalEntry: async (id: string, reason: string) => {
    const response = await apiClient.post(`/gl/entries/${id}/reverse`, { reason });
    return response.data;
  },

  // Accounts
  getAccounts: async (params?: {
    accountTypeId?: string;
    level?: number;
    isActive?: boolean;
  }) => {
    const response = await apiClient.get('/gl/accounts', { params });
    return response.data;
  },

  getAccount: async (id: string) => {
    const response = await apiClient.get(`/gl/accounts/${id}`);
    return response.data;
  },

  createAccount: async (data: Partial<Account>) => {
    const response = await apiClient.post('/gl/accounts', data);
    return response.data;
  },

  updateAccount: async (id: string, data: Partial<Account>) => {
    const response = await apiClient.put(`/gl/accounts/${id}`, data);
    return response.data;
  },

  // Trial Balance
  getTrialBalance: async (params: {
    asOfDate: string;
    fundId?: string;
  }) => {
    const response = await apiClient.get('/gl/trial-balance', { params });
    return response.data;
  },

  // Financial Reports
  getBalanceSheet: async (params: {
    asOfDate: string;
    fundId?: string;
  }) => {
    const response = await apiClient.get('/gl/reports/balance-sheet', { params });
    return response.data;
  },

  getIncomeStatement: async (params: {
    startDate: string;
    endDate: string;
    fundId?: string;
  }) => {
    const response = await apiClient.get('/gl/reports/income-statement', { params });
    return response.data;
  },

  getCashFlowStatement: async (params: {
    startDate: string;
    endDate: string;
    fundId?: string;
  }) => {
    const response = await apiClient.get('/gl/reports/cash-flow', { params });
    return response.data;
  },

  // Account Types
  getAccountTypes: async () => {
    const response = await apiClient.get('/gl/account-types');
    return response.data;
  },

  // Batches
  getBatches: async (params?: {
    status?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    const response = await apiClient.get('/gl/batches', { params });
    return response.data;
  },

  createBatch: async (data: { description: string }) => {
    const response = await apiClient.post('/gl/batches', data);
    return response.data;
  },
};

export default glService;
