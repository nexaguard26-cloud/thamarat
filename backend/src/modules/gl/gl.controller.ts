import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { GLService } from './gl.service';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';
import { Permissions } from '../../../common/decorators/permissions.decorator';
import { CreateBatchDto } from './dto/create-batch.dto';
import { CreateJournalEntryDto } from './dto/create-journal-entry.dto';

@ApiTags('gl')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('gl')
export class GLController {
  constructor(private readonly glService: GLService) {}

  @Post('batches')
  @Permissions('gl.create')
  @ApiOperation({ summary: 'إنشاء دفعة قيود جديدة - Create New Batch' })
  createBatch(@Body() createBatchDto: CreateBatchDto, @Request() req) {
    return this.glService.createBatch(createBatchDto, req.user.userId);
  }

  @Post('entries')
  @Permissions('gl.create')
  @ApiOperation({ summary: 'إضافة قيد محاسبي - Add Journal Entry' })
  createEntry(@Body() createEntryDto: any, @Request() req) {
    return this.glService.createEntry(createEntryDto, req.user.userId);
  }

  @Post('journal-entries')
  @Permissions('gl.create')
  @ApiOperation({ summary: 'إنشاء قيد مزدوج كامل - Create Complete Journal Entry' })
  createJournalEntry(
    @Body() createJournalEntryDto: CreateJournalEntryDto,
    @Request() req,
  ) {
    return this.glService.createJournalEntry(
      createJournalEntryDto.batch,
      createJournalEntryDto.entries,
      req.user.userId,
    );
  }

  @Post('batches/:id/post')
  @Permissions('gl.post')
  @ApiOperation({ summary: 'ترحيل دفعة قيود - Post Batch' })
  postBatch(@Param('id') id: string, @Request() req) {
    return this.glService.postBatch(id, req.user.userId);
  }

  @Post('batches/:id/reverse')
  @Permissions('gl.reverse')
  @ApiOperation({ summary: 'إلغاء دفعة قيود - Reverse Batch' })
  reverseBatch(
    @Param('id') id: string,
    @Body('reversalDate') reversalDate: Date,
    @Request() req,
  ) {
    return this.glService.reverseBatch(id, reversalDate || new Date(), req.user.userId);
  }

  @Get('batches')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'الحصول على قائمة الدفعات - Get Batches' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'sourceType', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findBatches(@Query() query: any) {
    return this.glService.findBatches({
      status: query.status,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
      sourceType: query.sourceType,
      page: parseInt(query.page) || 1,
      limit: parseInt(query.limit) || 20,
    });
  }

  @Get('batches/:id')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'الحصول على دفعة قيود - Get Batch' })
  getBatch(@Param('id') id: string) {
    return this.glService.getBatch(id);
  }

  @Get('entries')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'الحصول على قائمة القيود - Get Journal Entries' })
  @ApiQuery({ name: 'accountId', required: false })
  @ApiQuery({ name: 'fundId', required: false })
  @ApiQuery({ name: 'projectId', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findEntries(@Query() query: any) {
    return this.glService.findEntries({
      accountId: query.accountId,
      fundId: query.fundId,
      projectId: query.projectId,
      startDate: query.startDate ? new Date(query.startDate) : undefined,
      endDate: query.endDate ? new Date(query.endDate) : undefined,
      page: parseInt(query.page) || 1,
      limit: parseInt(query.limit) || 50,
    });
  }

  @Get('reports/trial-balance')
  @Permissions('gl.view')
  @ApiOperation({ summary: 'ميزان المراجعة - Trial Balance Report' })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiQuery({ name: 'fundId', required: false })
  getTrialBalance(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('fundId') fundId?: string,
  ) {
    return this.glService.getTrialBalance(
      new Date(startDate),
      new Date(endDate),
      fundId,
    );
  }
}
