import apiClient from './apiClient';

// Types
export interface Fund {
  id: string;
  funding_agreement_id?: string;
  fund_number: string;
  name_ar: string;
  name_en: string;
  fund_type: 'unrestricted' | 'restricted' | 'temporarily_restricted';
  restriction_type?: 'purpose' | 'time' | 'donor';
  total_amount: number;
  available_amount: number;
  committed_amount: number;
  spent_amount: number;
  currency: string;
  start_date?: string;
  end_date?: string;
  status: 'active' | 'closed' | 'completed';
  donor_id?: string;
  donor_name?: string;
}

export interface Donor {
  id: string;
  name_ar: string;
  name_en: string;
  code: string;
  donor_type: 'un' | 'usaid' | 'echo' | 'fcdo' | 'giz' | 'custom';
  contact_person?: string;
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  is_active: boolean;
}

export interface FundingAgreement {
  id: string;
  donor_id: string;
  donor_name?: string;
  agreement_number: string;
  title_ar: string;
  title_en: string;
  description?: string;
  total_amount: number;
  currency: string;
  start_date: string;
  end_date: string;
  reporting_frequency: 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
  status: 'draft' | 'active' | 'completed' | 'terminated';
  indirect_cost_rate?: number;
}

// API Functions
export const fundService = {
  // Funds
  getFunds: async (params?: {
    status?: string;
    fundType?: string;
    donorId?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get('/funds', { params });
    return response.data;
  },

  getFund: async (id: string) => {
    const response = await apiClient.get(`/funds/${id}`);
    return response.data;
  },

  createFund: async (data: Partial<Fund>) => {
    const response = await apiClient.post('/funds', data);
    return response.data;
  },

  updateFund: async (id: string, data: Partial<Fund>) => {
    const response = await apiClient.put(`/funds/${id}`, data);
    return response.data;
  },

  closeFund: async (id: string) => {
    const response = await apiClient.post(`/funds/${id}/close`);
    return response.data;
  },

  getFundUtilization: async (id: string, params?: { asOfDate?: string }) => {
    const response = await apiClient.get(`/funds/${id}/utilization`, { params });
    return response.data;
  },

  getFundTransactions: async (id: string, params?: { page?: number; limit?: number }) => {
    const response = await apiClient.get(`/funds/${id}/transactions`, { params });
    return response.data;
  },

  // Donors
  getDonors: async (params?: {
    donorType?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get('/funds/donors', { params });
    return response.data;
  },

  getDonor: async (id: string) => {
    const response = await apiClient.get(`/funds/donors/${id}`);
    return response.data;
  },

  createDonor: async (data: Partial<Donor>) => {
    const response = await apiClient.post('/funds/donors', data);
    return response.data;
  },

  updateDonor: async (id: string, data: Partial<Donor>) => {
    const response = await apiClient.put(`/funds/donors/${id}`, data);
    return response.data;
  },

  // Funding Agreements
  getFundingAgreements: async (params?: {
    donorId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get('/funds/agreements', { params });
    return response.data;
  },

  getFundingAgreement: async (id: string) => {
    const response = await apiClient.get(`/funds/agreements/${id}`);
    return response.data;
  },

  createFundingAgreement: async (data: Partial<FundingAgreement>) => {
    const response = await apiClient.post('/funds/agreements', data);
    return response.data;
  },

  updateFundingAgreement: async (id: string, data: Partial<FundingAgreement>) => {
    const response = await apiClient.put(`/funds/agreements/${id}`, data);
    return response.data;
  },

  // Reports
  getFundUtilizationReport: async (fundId: string, asOfDate: string) => {
    const response = await apiClient.get('/gl/reports/fund-utilization', {
      params: { fundId, asOfDate },
    });
    return response.data;
  },

  getDonorSummary: async (donorId: string) => {
    const response = await apiClient.get(`/funds/donors/${donorId}/summary`);
    return response.data;
  },
};

export default fundService;
