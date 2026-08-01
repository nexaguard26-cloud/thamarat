import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { OrganizationService } from './organization.service';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('organization')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Get()
  @Permissions('admin.organization')
  findAll() {
    return this.organizationService.findAll();
  }

  @Get(':id')
  @Permissions('admin.organization')
  findOne(@Param('id') id: string) {
    return this.organizationService.findOne(id);
  }

  @Get('current')
  @Permissions('organization.view')
  getCurrent() {
    return this.organizationService.getCurrent();
  }

  @Post()
  @Permissions('admin.organization')
  create(@Body() data: any) {
    return this.organizationService.create(data);
  }

  @Put(':id')
  @Permissions('admin.organization')
  update(@Param('id') id: string, @Body() data: any) {
    return this.organizationService.update(id, data);
  }
}
