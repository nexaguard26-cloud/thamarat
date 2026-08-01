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
import { ReportingService } from './reporting.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('reports')
export class ReportingController {
  constructor(private readonly reportingService: ReportingService) {}

  @Get()
  @Permissions('report.view')
  @ApiOperation({ summary: 'الحصول على قائمة التقارير - Get All Reports' })
  @ApiQuery({ name: 'reportType', required: false })
  @ApiQuery({ name: 'status', required: false })
  findAll(@Query() query: any) {
    return this.reportingService.findAll({
      reportType: query.reportType,
      status: query.status,
    });
  }

  @Get(':id')
  @Permissions('report.view')
  @ApiOperation({ summary: 'الحصول على تقرير - Get Report' })
  findOne(@Param('id') id: string) {
    return this.reportingService.findOne(id);
  }

  @Post()
  @Permissions('report.create')
  @ApiOperation({ summary: 'إنشاء تقرير جديد - Create Report' })
  create(@Body() data: any) {
    return this.reportingService.create(data);
  }

  @Patch(':id')
  @Permissions('report.edit')
  @ApiOperation({ summary: 'تحديث تقرير - Update Report' })
  update(@Param('id') id: string, @Body() data: any) {
    return this.reportingService.update(id, data);
  }

  @Delete(':id')
  @Permissions('report.delete')
  @ApiOperation({ summary: 'حذف تقرير - Delete Report' })
  remove(@Param('id') id: string) {
    return this.reportingService.remove(id);
  }
}
