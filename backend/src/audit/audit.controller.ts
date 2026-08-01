import {
  Controller,
  Get,
  Post,
  Query,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AuditService } from './audit.service';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { Permissions } from '../common/decorators/permissions.decorator';

@ApiTags('audit')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logs')
  @Permissions('audit.view')
  @ApiOperation({ summary: 'الحصول على سجلات التدقيق - Get Audit Logs' })
  @ApiQuery({ name: 'userId', required: false })
  @ApiQuery({ name: 'entityType', required: false })
  @ApiQuery({ name: 'entityId', required: false })
  @ApiQuery({ name: 'action', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  getAuditLogs(@Query() query: any) {
    return this.auditService.getAuditLogs({
      userId: query.userId,
      entityType: query.entityType,
      entityId: query.entityId,
      action: query.action,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
      page: parseInt(query.page) || 1,
      limit: parseInt(query.limit) || 50,
    });
  }

  @Get('logs/entity/:entityType/:entityId')
  @Permissions('audit.view')
  @ApiOperation({ summary: 'الحصول على سجل التدقيق لكيان محدد - Get Audit Logs for Entity' })
  getEntityAuditLogs(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    return this.auditService.getAuditLogs({
      entityType,
      entityId,
    });
  }

  @Get('verify/integrity')
  @Permissions('auditor')
  @ApiOperation({ summary: 'التحقق من سلامة سجلات التدقيق - Verify Audit Integrity' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  verifyIntegrity(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.auditService.verifyAuditIntegrity(
      new Date(startDate),
      new Date(endDate),
    );
  }

  @Get('verify/transactions/:entityType/:entityId')
  @Permissions('auditor')
  @ApiOperation({ summary: 'التحقق من سلسلة المعاملات - Verify Transaction Chain' })
  verifyTransactionChain(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    return this.auditService.verifyTransactionChain(entityType, entityId);
  }

  @Get('transactions/:entityType/:entityId')
  @Permissions('audit.view')
  @ApiOperation({ summary: 'الحصول على سجل المعاملات - Get Transaction History' })
  getTransactionHistory(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    return this.auditService.getTransactionHistory(entityType, entityId);
  }

  @Get('export')
  @Permissions('audit.view')
  @ApiOperation({ summary: 'تصدير سجلات التدقيق - Export Audit Logs' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiQuery({ name: 'format', required: false, enum: ['json', 'csv'] })
  exportAuditLogs(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('format') format: 'json' | 'csv' = 'json',
  ) {
    return this.auditService.exportAuditLogs(
      new Date(startDate),
      new Date(endDate),
      format,
    );
  }
}
