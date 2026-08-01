import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { FinancialReportsService } from './financial-reports.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('financial-reports')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('gl/reports')
export class FinancialReportsController {
  constructor(private readonly financialReportsService: FinancialReportsService) {}

  @Get('balance-sheet')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'الميزانية العمومية - Balance Sheet' })
  @ApiQuery({ name: 'asOfDate', required: true })
  @ApiQuery({ name: 'fundId', required: false })
  getBalanceSheet(
    @Query('asOfDate') asOfDate: string,
    @Query('fundId') fundId?: string,
  ) {
    return this.financialReportsService.getBalanceSheet(
      new Date(asOfDate),
      fundId,
    );
  }

  @Get('income-statement')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'قائمة الدخل - Income Statement' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiQuery({ name: 'fundId', required: false })
  getIncomeStatement(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('fundId') fundId?: string,
  ) {
    return this.financialReportsService.getIncomeStatement(
      new Date(startDate),
      new Date(endDate),
      fundId,
    );
  }

  @Get('cash-flow')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'قائمة التدفقات النقدية - Cash Flow Statement' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiQuery({ name: 'fundId', required: false })
  getCashFlowStatement(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('fundId') fundId?: string,
  ) {
    return this.financialReportsService.getCashFlowStatement(
      new Date(startDate),
      new Date(endDate),
      fundId,
    );
  }

  @Get('changes-in-net-assets')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'التغيرات في صافي الأصول - Statement of Changes in Net Assets' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiQuery({ name: 'fundId', required: false })
  getStatementOfChanges(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('fundId') fundId?: string,
  ) {
    return this.financialReportsService.getStatementOfChangesInNetAssets(
      new Date(startDate),
      new Date(endDate),
      fundId,
    );
  }

  @Get('fund-utilization')
  @Permissions('fund.view')
  @ApiOperation({ summary: 'تقرير استخدام الصندوق - Fund Utilization Report' })
  @ApiQuery({ name: 'fundId', required: true })
  @ApiQuery({ name: 'asOfDate', required: true })
  getFundUtilization(
    @Query('fundId') fundId: string,
    @Query('asOfDate') asOfDate: string,
  ) {
    return this.financialReportsService.getFundUtilizationReport(
      fundId,
      new Date(asOfDate),
    );
  }
}
