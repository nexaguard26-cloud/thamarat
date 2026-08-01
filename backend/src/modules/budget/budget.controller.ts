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
import { BudgetService } from './budget.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';

@ApiTags('budgets')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('budgets')
export class BudgetController {
  constructor(private readonly budgetService: BudgetService) {}

  @Get()
  @Permissions('budget.view')
  @ApiOperation({ summary: 'الحصول على قائمة الميزانيات - Get All Budgets' })
  @ApiQuery({ name: 'fiscalYear', required: false })
  @ApiQuery({ name: 'status', required: false })
  findAll(@Query() query: any) {
    return this.budgetService.findAll({
      fiscalYear: query.fiscalYear,
      status: query.status,
    });
  }

  @Get(':id')
  @Permissions('budget.view')
  @ApiOperation({ summary: 'الحصول على ميزانية - Get Budget' })
  findOne(@Param('id') id: string) {
    return this.budgetService.findOne(id);
  }

  @Post()
  @Permissions('budget.create')
  @ApiOperation({ summary: 'إنشاء ميزانية جديدة - Create Budget' })
  create(@Body() data: any) {
    return this.budgetService.create(data);
  }

  @Patch(':id')
  @Permissions('budget.edit')
  @ApiOperation({ summary: 'تحديث ميزانية - Update Budget' })
  update(@Param('id') id: string, @Body() data: any) {
    return this.budgetService.update(id, data);
  }

  @Delete(':id')
  @Permissions('budget.delete')
  @ApiOperation({ summary: 'حذف ميزانية - Delete Budget' })
  remove(@Param('id') id: string) {
    return this.budgetService.remove(id);
  }
}
