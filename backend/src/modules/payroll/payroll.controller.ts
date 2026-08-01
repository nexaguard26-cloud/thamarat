import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { PayrollService } from './payroll.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('payrolls')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('payrolls')
export class PayrollController {
  constructor(private readonly payrollService: PayrollService) {}

  @Get()
  @Permissions('payroll.view')
  @ApiOperation({ summary: 'الحصول على قائمة كشوف الرواتب - Get All Payrolls' })
  @ApiQuery({ name: 'employeeId', required: false })
  @ApiQuery({ name: 'status', required: false })
  findAll(@Query() query: any) {
    return this.payrollService.findAll({
      employeeId: query.employeeId,
      status: query.status,
    });
  }

  @Get(':id')
  @Permissions('payroll.view')
  @ApiOperation({ summary: 'الحصول على كشف راتب - Get Payroll' })
  findOne(@Param('id') id: string) {
    return this.payrollService.findOne(id);
  }

  @Post()
  @Permissions('payroll.create')
  @ApiOperation({ summary: 'إنشاء كشف راتب جديد - Create Payroll' })
  create(@Body() data: any) {
    return this.payrollService.create(data);
  }

  @Patch(':id')
  @Permissions('payroll.edit')
  @ApiOperation({ summary: 'تحديث كشف راتب - Update Payroll' })
  update(@Param('id') id: string, @Body() data: any) {
    return this.payrollService.update(id, data);
  }

  @Delete(':id')
  @Permissions('payroll.delete')
  @ApiOperation({ summary: 'حذف كشف راتب - Delete Payroll' })
  remove(@Param('id') id: string) {
    return this.payrollService.remove(id);
  }
}
