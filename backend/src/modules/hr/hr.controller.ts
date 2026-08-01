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
import { HrService } from './hr.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('employees')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('employees')
export class HrController {
  constructor(private readonly hrService: HrService) {}

  @Get()
  @Permissions('employee.view')
  @ApiOperation({ summary: 'الحصول على قائمة الموظفين - Get All Employees' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'departmentId', required: false })
  findAll(@Query() query: any) {
    return this.hrService.findAll({
      status: query.status,
      departmentId: query.departmentId,
    });
  }

  @Get(':id')
  @Permissions('employee.view')
  @ApiOperation({ summary: 'الحصول على موظف - Get Employee' })
  findOne(@Param('id') id: string) {
    return this.hrService.findOne(id);
  }

  @Post()
  @Permissions('employee.create')
  @ApiOperation({ summary: 'إضافة موظف جديد - Create Employee' })
  create(@Body() data: any) {
    return this.hrService.create(data);
  }

  @Patch(':id')
  @Permissions('employee.edit')
  @ApiOperation({ summary: 'تحديث موظف - Update Employee' })
  update(@Param('id') id: string, @Body() data: any) {
    return this.hrService.update(id, data);
  }

  @Delete(':id')
  @Permissions('employee.delete')
  @ApiOperation({ summary: 'حذف موظف - Delete Employee' })
  remove(@Param('id') id: string) {
    return this.hrService.remove(id);
  }
}
