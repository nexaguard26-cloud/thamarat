import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Permissions('admin.users')
  @ApiOperation({ summary: 'الحصول على قائمة المستخدمين - Get All Users' })
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @Permissions('admin.users')
  @ApiOperation({ summary: 'الحصول على مستخدم - Get User' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Get('profile/me')
  @ApiOperation({ summary: 'الحصول على ملفي - Get My Profile' })
  getProfile(@Request() req) {
    return this.usersService.findOne(req.user.userId);
  }

  @Patch(':id')
  @Permissions('admin.users')
  @ApiOperation({ summary: 'تحديث مستخدم - Update User' })
  update(@Param('id') id: string, @Body() data: any) {
    return this.usersService.update(id, data);
  }

  @Delete(':id')
  @Permissions('admin.users')
  @ApiOperation({ summary: 'حذف مستخدم - Delete User' })
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
