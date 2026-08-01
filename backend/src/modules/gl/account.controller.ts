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
import { AccountService } from './account.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('accounts')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('accounts')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
  @Permissions('gl.view')
  @ApiOperation({ summary: 'الحصول على شجرة الحسابات - Get Chart of Accounts' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'typeId', required: false })
  @ApiQuery({ name: 'parentId', required: false })
  @ApiQuery({ name: 'isActive', required: false })
  findAll(@Query() query: any) {
    return this.accountService.findAll({
      search: query.search,
      typeId: query.typeId,
      parentId: query.parentId,
      isActive: query.isActive !== undefined ? query.isActive === 'true' : undefined,
    });
  }

  @Get('tree')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'الحصول على شجرة الحسابات كاملة - Get Account Tree' })
  getAccountTree() {
    return this.accountService.getAccountTree();
  }

  @Get('types')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'الحصول على أنواع الحسابات - Get Account Types' })
  findAllTypes() {
    return this.accountService.findAllTypes();
  }

  @Get('by-type/:typeId')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'الحصول على الحسابات حسب النوع - Get Accounts By Type' })
  getAccountsByType(@Param('typeId') typeId: string) {
    return this.accountService.getAccountsByType(typeId);
  }

  @Get(':id')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'الحصول على حساب - Get Account' })
  findOne(@Param('id') id: string) {
    return this.accountService.findOne(id);
  }

  @Post()
  @Permissions('gl.create')
  @ApiOperation({ summary: 'إنشاء حساب جديد - Create Account' })
  create(@Body() data: any) {
    return this.accountService.create(data);
  }

  @Patch(':id')
  @Permissions('gl.edit')
  @ApiOperation({ summary: 'تحديث حساب - Update Account' })
  update(@Param('id') id: string, @Body() data: any) {
    return this.accountService.update(id, data);
  }

  @Delete(':id')
  @Permissions('gl.edit')
  @ApiOperation({ summary: 'حذف حساب - Delete Account' })
  remove(@Param('id') id: string) {
    return this.accountService.remove(id);
  }
}
