import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesService } from './roles.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('roles')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @Permissions('admin.roles')
  @ApiOperation({ summary: 'الحصول على قائمة الأدوار - Get All Roles' })
  findAll() {
    return this.rolesService.findAll();
  }

  @Get('permissions')
  @Permissions('admin.roles')
  @ApiOperation({ summary: 'الحصول على قائمة الصلاحيات - Get All Permissions' })
  findAllPermissions() {
    return this.rolesService.findAllPermissions();
  }

  @Get(':id')
  @Permissions('admin.roles')
  @ApiOperation({ summary: 'الحصول على دور - Get Role' })
  findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  @Post()
  @Permissions('admin.roles')
  @ApiOperation({ summary: 'إنشاء دور جديد - Create Role' })
  create(@Body() data: any) {
    return this.rolesService.create(data);
  }

  @Patch(':id')
  @Permissions('admin.roles')
  @ApiOperation({ summary: 'تحديث دور - Update Role' })
  update(@Param('id') id: string, @Body() data: any) {
    return this.rolesService.update(id, data);
  }

  @Post(':id/permissions/:permissionId')
  @Permissions('admin.roles')
  @ApiOperation({ summary: 'إضافة صلاحية للدور - Add Permission to Role' })
  addPermission(@Param('id') id: string, @Param('permissionId') permissionId: string) {
    return this.rolesService.addPermission(id, permissionId);
  }

  @Delete(':id/permissions/:permissionId')
  @Permissions('admin.roles')
  @ApiOperation({ summary: 'إزالة صلاحية من الدور - Remove Permission from Role' })
  removePermission(@Param('id') id: string, @Param('permissionId') permissionId: string) {
    return this.rolesService.removePermission(id, permissionId);
  }

  @Delete(':id')
  @Permissions('admin.roles')
  @ApiOperation({ summary: 'حذف دور - Delete Role' })
  remove(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }
}
