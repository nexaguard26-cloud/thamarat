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
import { AssetsService } from './assets.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('assets')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Get()
  @Permissions('asset.view')
  @ApiOperation({ summary: 'الحصول على قائمة الأصول - Get All Assets' })
  @ApiQuery({ name: 'assetType', required: false })
  @ApiQuery({ name: 'status', required: false })
  findAll(@Query() query: any) {
    return this.assetsService.findAll({
      assetType: query.assetType,
      status: query.status,
    });
  }

  @Get(':id')
  @Permissions('asset.view')
  @ApiOperation({ summary: 'الحصول على أصل - Get Asset' })
  findOne(@Param('id') id: string) {
    return this.assetsService.findOne(id);
  }

  @Post()
  @Permissions('asset.create')
  @ApiOperation({ summary: 'إضافة أصل جديد - Create Asset' })
  create(@Body() data: any) {
    return this.assetsService.create(data);
  }

  @Patch(':id')
  @Permissions('asset.edit')
  @ApiOperation({ summary: 'تحديث أصل - Update Asset' })
  update(@Param('id') id: string, @Body() data: any) {
    return this.assetsService.update(id, data);
  }

  @Delete(':id')
  @Permissions('asset.delete')
  @ApiOperation({ summary: 'حذف أصل - Delete Asset' })
  remove(@Param('id') id: string) {
    return this.assetsService.remove(id);
  }
}
