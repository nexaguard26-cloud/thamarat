import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import * as crypto from 'crypto';
import { AuditLog } from './entities/audit-log.entity';
import { TransactionHistory } from './entities/transaction-history.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
    @InjectRepository(TransactionHistory)
    private transactionHistoryRepository: Repository<TransactionHistory>,
  ) {}

  /**
   * Log an audit event with immutability guarantees
   */
  async logAuditEvent(data: {
    userId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    oldValues?: any;
    newValues?: any;
    ipAddress?: string;
    userAgent?: string;
    deviceInfo?: any;
    sessionId?: string;
  }): Promise<AuditLog> {
    // Calculate checksum for integrity verification
    const checksum = this.calculateChecksum({
      userId: data.userId,
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId,
      oldValues: data.oldValues,
      newValues: data.newValues,
      timestamp: new Date().toISOString(),
    });

    const auditLog = this.auditLogRepository.create({
      user_id: data.userId,
      action: data.action,
      entity_type: data.entityType,
      entity_id: data.entityId,
      old_values: data.oldValues,
      new_values: data.newValues,
      ip_address: data.ipAddress,
      user_agent: data.userAgent,
      device_info: data.deviceInfo,
      session_id: data.sessionId,
      checksum,
    });

    return this.auditLogRepository.save(auditLog);
  }

  /**
   * Record a transaction in the immutable history chain
   */
  async recordTransaction(data: {
    entityType: string;
    entityId: string;
    transactionData: any;
  }): Promise<TransactionHistory> {
    // Get the previous hash (last transaction for this entity)
    const lastTransaction = await this.transactionHistoryRepository.findOne({
      where: { entity_type: data.entityType, entity_id: data.entityId },
      order: { created_at: 'DESC' },
    });

    const previousHash = lastTransaction?.transaction_hash || 'GENESIS';

    // Calculate transaction hash
    const transactionHash = this.calculateHash({
      entityType: data.entityType,
      entityId: data.entityId,
      transactionData: data.transactionData,
      previousHash,
      timestamp: new Date().toISOString(),
    });

    const transaction = this.transactionHistoryRepository.create({
      entity_type: data.entityType,
      entity_id: data.entityId,
      transaction_hash: transactionHash,
      previous_hash: previousHash,
      transaction_data: data.transactionData,
    });

    return this.transactionHistoryRepository.save(transaction);
  }

  /**
   * Verify the integrity of audit logs
   */
  async verifyAuditIntegrity(startDate: Date, endDate: Date): Promise<{
    valid: boolean;
    tamperedLogs: string[];
  }> {
    const logs = await this.auditLogRepository.find({
      where: {
        created_at: Between(startDate, endDate),
      },
      order: { created_at: 'ASC' },
    });

    const tamperedLogs: string[] = [];

    for (const log of logs) {
      const calculatedChecksum = this.calculateChecksum({
        userId: log.user_id,
        action: log.action,
        entityType: log.entity_type,
        entityId: log.entity_id,
        oldValues: log.old_values,
        newValues: log.new_values,
        timestamp: log.created_at.toISOString(),
      });

      if (calculatedChecksum !== log.checksum) {
        tamperedLogs.push(log.id);
      }
    }

    return {
      valid: tamperedLogs.length === 0,
      tamperedLogs,
    };
  }

  /**
   * Verify the integrity of the transaction chain
   */
  async verifyTransactionChain(entityType: string, entityId: string): Promise<{
    valid: boolean;
    brokenAt: string | null;
  }> {
    const transactions = await this.transactionHistoryRepository.find({
      where: { entity_type: entityType, entity_id: entityId },
      order: { created_at: 'ASC' },
    });

    let previousHash = 'GENESIS';

    for (const transaction of transactions) {
      if (transaction.previous_hash !== previousHash) {
        return {
          valid: false,
          brokenAt: transaction.id,
        };
      }

      const calculatedHash = this.calculateHash({
        entityType: transaction.entity_type,
        entityId: transaction.entity_id,
        transactionData: transaction.transaction_data,
        previousHash: transaction.previous_hash,
        timestamp: transaction.created_at.toISOString(),
      });

      if (calculatedHash !== transaction.transaction_hash) {
        return {
          valid: false,
          brokenAt: transaction.id,
        };
      }

      previousHash = transaction.transaction_hash;
    }

    return {
      valid: true,
      brokenAt: null,
    };
  }

  /**
   * Get audit logs with filtering
   */
  async getAuditLogs(options: {
    userId?: string;
    entityType?: string;
    entityId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    limit?: number;
  }) {
    const queryBuilder = this.auditLogRepository.createQueryBuilder('log');

    if (options.userId) {
      queryBuilder.andWhere('log.user_id = :userId', { userId: options.userId });
    }
    if (options.entityType) {
      queryBuilder.andWhere('log.entity_type = :entityType', { entityType: options.entityType });
    }
    if (options.entityId) {
      queryBuilder.andWhere('log.entity_id = :entityId', { entityId: options.entityId });
    }
    if (options.action) {
      queryBuilder.andWhere('log.action = :action', { action: options.action });
    }
    if (options.startDate) {
      queryBuilder.andWhere('log.created_at >= :startDate', { startDate: options.startDate });
    }
    if (options.endDate) {
      queryBuilder.andWhere('log.created_at <= :endDate', { endDate: options.endDate });
    }

    const page = options.page || 1;
    const limit = options.limit || 50;

    const [logs, total] = await queryBuilder
      .orderBy('log.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: logs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get transaction history for an entity
   */
  async getTransactionHistory(entityType: string, entityId: string) {
    return this.transactionHistoryRepository.find({
      where: { entity_type: entityType, entity_id: entityId },
      order: { created_at: 'DESC' },
    });
  }

  /**
   * Export audit logs for external auditors
   */
  async exportAuditLogs(startDate: Date, endDate: Date, format: 'json' | 'csv' = 'json') {
    const logs = await this.auditLogRepository.find({
      where: {
        created_at: Between(startDate, endDate),
      },
      order: { created_at: 'ASC' },
    });

    if (format === 'json') {
      return logs;
    }

    // CSV format
    const headers = [
      'ID', 'User ID', 'Action', 'Entity Type', 'Entity ID',
      'IP Address', 'Timestamp', 'Checksum', 'Old Values', 'New Values',
    ];

    const rows = logs.map((log) => [
      log.id,
      log.user_id,
      log.action,
      log.entity_type,
      log.entity_id,
      log.ip_address,
      log.created_at.toISOString(),
      log.checksum,
      JSON.stringify(log.old_values),
      JSON.stringify(log.new_values),
    ]);

    return [headers, ...rows].map((row) => row.join(',')).join('\n');
  }

  private calculateChecksum(data: any): string {
    const content = JSON.stringify(data);
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  private calculateHash(data: any): string {
    const content = JSON.stringify(data);
    return crypto.createHash('sha256').update(content).digest('hex');
  }
}
