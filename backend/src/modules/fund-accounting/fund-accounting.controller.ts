import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { FundAccountingService } from './fund-accounting.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('funds')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('funds')
export class FundAccountingController {
  constructor(private readonly fundAccountingService: FundAccountingService) {}

  // Funds endpoints
  @Get()
  @Permissions('fund.view')
  @ApiOperation({ summary: 'الحصول على قائمة الصناديق - Get All Funds' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'fundType', required: false })
  findAllFunds(@Query() query: any) {
    return this.fundAccountingService.findAllFunds({
      status: query.status,
      fundType: query.fundType,
    });
  }

  @Get(':id')
  @Permissions('fund.view')
  @ApiOperation({ summary: 'الحصول على صندوق - Get Fund' })
  findFund(@Param('id') id: string) {
    return this.fundAccountingService.findFund(id);
  }

  @Post()
  @Permissions('fund.create')
  @ApiOperation({ summary: 'إنشاء صندوق جديد - Create Fund' })
  createFund(@Body() data: any) {
    return this.fundAccountingService.createFund(data);
  }

  @Patch(':id')
  @Permissions('fund.edit')
  @ApiOperation({ summary: 'تحديث صندوق - Update Fund' })
  updateFund(@Param('id') id: string, @Body() data: any) {
    return this.fundAccountingService.updateFund(id, data);
  }

  @Get('reports/utilization')
  @Permissions('fund.view')
  @ApiOperation({ summary: 'تقرير استخدام الصناديق - Fund Utilization Report' })
  @ApiQuery({ name: 'fundId', required: false })
  getFundUtilization(@Query('fundId') fundId?: string) {
    return this.fundAccountingService.getFundUtilization(fundId);
  }

  // Donors endpoints
  @Get('donors')
  @Permissions('fund.view')
  @ApiOperation({ summary: 'الحصول على قائمة المانحين - Get All Donors' })
  @ApiQuery({ name: 'isActive', required: false })
  findAllDonors(@Query('isActive') isActive?: string) {
    return this.fundAccountingService.findAllDonors({
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
    });
  }

  @Get('donors/:id')
  @Permissions('fund.view')
  @ApiOperation({ summary: 'الحصول على مانح - Get Donor' })
  findDonor(@Param('id') id: string) {
    return this.fundAccountingService.findDonor(id);
  }

  @Post('donors')
  @Permissions('fund.create')
  @ApiOperation({ summary: 'إنشاء مانح جديد - Create Donor' })
  createDonor(@Body() data: any) {
    return this.fundAccountingService.createDonor(data);
  }

  // Funding Agreements endpoints
  @Get('agreements')
  @Permissions('fund.view')
  @ApiOperation({ summary: 'الحصول على قائمة اتفاقيات التمويل - Get All Agreements' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'donorId', required: false })
  findAllAgreements(@Query() query: any) {
    return this.fundAccountingService.findAllAgreements({
      status: query.status,
      donorId: query.donorId,
    });
  }

  @Get('agreements/:id')
  @Permissions('fund.view')
  @ApiOperation({ summary: 'الحصول على اتفاقية تمويل - Get Agreement' })
  findAgreement(@Param('id') id: string) {
    return this.fundAccountingService.findAgreement(id);
  }

  @Post('agreements')
  @Permissions('fund.create')
  @ApiOperation({ summary: 'إنشاء اتفاقية تمويل جديدة - Create Agreement' })
  createAgreement(@Body() data: any) {
    return this.fundAccountingService.createAgreement(data);
  }
}
