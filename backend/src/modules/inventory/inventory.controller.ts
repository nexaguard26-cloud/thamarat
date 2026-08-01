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
import { InventoryService } from './inventory.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('inventories')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('inventories')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @Permissions('inventory.view')
  @ApiOperation({ summary: 'الحصول على قائمة المخزون - Get All Inventory Items' })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'warehouseId', required: false })
  findAll(@Query() query: any) {
    return this.inventoryService.findAll({
      category: query.category,
      status: query.status,
      warehouseId: query.warehouseId,
    });
  }

  @Get(':id')
  @Permissions('inventory.view')
  @ApiOperation({ summary: 'الحصول على صنف مخزون - Get Inventory Item' })
  findOne(@Param('id') id: string) {
    return this.inventoryService.findOne(id);
  }

  @Post()
  @Permissions('inventory.create')
  @ApiOperation({ summary: 'إضافة صنف مخزون جديد - Create Inventory Item' })
  create(@Body() data: any) {
    return this.inventoryService.create(data);
  }

  @Patch(':id')
  @Permissions('inventory.edit')
  @ApiOperation({ summary: 'تحديث صنف مخزون - Update Inventory Item' })
  update(@Param('id') id: string, @Body() data: any) {
    return this.inventoryService.update(id, data);
  }

  @Patch(':id/quantity')
  @Permissions('inventory.edit')
  @ApiOperation({ summary: 'تحديث كمية الصنف - Update Item Quantity' })
  updateQuantity(@Param('id') id: string, @Body('quantity') quantity: number) {
    return this.inventoryService.updateQuantity(id, quantity);
  }

  @Delete(':id')
  @Permissions('inventory.delete')
  @ApiOperation({ summary: 'حذف صنف مخزون - Delete Inventory Item' })
  remove(@Param('id') id: string) {
    return this.inventoryService.remove(id);
  }
}
