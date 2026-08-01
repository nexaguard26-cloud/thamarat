import apiClient from './apiClient';

// Types
export interface AuditLog {
  id: string;
  user_id: string;
  user_name?: string;
  action: 'create' | 'update' | 'delete' | 'login' | 'logout' | 'post' | 'reverse';
  entity_type: string;
  entity_id?: string;
  old_values?: any;
  new_values?: any;
  ip_address?: string;
  user_agent?: string;
  session_id?: string;
  checksum: string;
  created_at: string;
}

export interface TransactionHistory {
  id: string;
  entity_type: string;
  entity_id: string;
  transaction_hash: string;
  previous_hash: string;
  transaction_data: any;
  created_at: string;
}

export interface IntegrityVerification {
  valid: boolean;
  tamperedLogs: string[];
  verifiedAt: string;
}

export interface TransactionChainVerification {
  valid: boolean;
  brokenAt: string | null;
}

// API Functions
export const auditService = {
  // Audit Logs
  getAuditLogs: async (params?: {
    userId?: string;
    entityType?: string;
    entityId?: string;
    action?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get('/audit/logs', { params });
    return response.data;
  },

  getEntityAuditLogs: async (entityType: string, entityId: string) => {
    const response = await apiClient.get(
      `/audit/logs/entity/${entityType}/${entityId}`
    );
    return response.data;
  },

  // Integrity Verification
  verifyAuditIntegrity: async (startDate: string, endDate: string) => {
    const response = await apiClient.get('/audit/verify/integrity', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  verifyTransactionChain: async (entityType: string, entityId: string) => {
    const response = await apiClient.get(
      `/audit/verify/transactions/${entityType}/${entityId}`
    );
    return response.data;
  },

  // Transaction History
  getTransactionHistory: async (entityType: string, entityId: string) => {
    const response = await apiClient.get(
      `/audit/transactions/${entityType}/${entityId}`
    );
    return response.data;
  },

  // Export
  exportAuditLogs: async (
    startDate: string,
    endDate: string,
    format: 'json' | 'csv' = 'json'
  ) => {
    const response = await apiClient.get('/audit/export', {
      params: { startDate, endDate, format },
      responseType: format === 'csv' ? 'blob' : 'json',
    });
    return response.data;
  },
};

export default auditService;
