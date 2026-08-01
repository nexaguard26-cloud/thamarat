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
import { ProcurementService } from './procurement.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('procurements')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('procurements')
export class ProcurementController {
  constructor(private readonly procurementService: ProcurementService) {}

  @Get()
  @Permissions('procurement.view')
  @ApiOperation({ summary: 'الحصول على قائمة المشتريات - Get All Procurements' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'procurementType', required: false })
  findAll(@Query() query: any) {
    return this.procurementService.findAll({
      status: query.status,
      procurementType: query.procurementType,
    });
  }

  @Get(':id')
  @Permissions('procurement.view')
  @ApiOperation({ summary: 'الحصول على عملية شراء - Get Procurement' })
  findOne(@Param('id') id: string) {
    return this.procurementService.findOne(id);
  }

  @Post()
  @Permissions('procurement.create')
  @ApiOperation({ summary: 'إنشاء عملية شراء جديدة - Create Procurement' })
  create(@Body() data: any) {
    return this.procurementService.create(data);
  }

  @Patch(':id')
  @Permissions('procurement.edit')
  @ApiOperation({ summary: 'تحديث عملية شراء - Update Procurement' })
  update(@Param('id') id: string, @Body() data: any) {
    return this.procurementService.update(id, data);
  }

  @Delete(':id')
  @Permissions('procurement.delete')
  @ApiOperation({ summary: 'حذف عملية شراء - Delete Procurement' })
  remove(@Param('id') id: string) {
    return this.procurementService.remove(id);
  }
}
