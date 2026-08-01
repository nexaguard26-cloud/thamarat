import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JournalBatch } from './entities/journal-batch.entity';
import { JournalEntry } from './entities/journal-entry.entity';
import { Account } from './entities/account.entity';
import { AccountType } from './entities/account-type.entity';
import { GLService } from './gl.service';
import { GLController } from './gl.controller';
import { AccountController } from './account.controller';
import { AccountService } from './account.service';
import { FinancialReportsService } from './financial-reports.service';
import { FinancialReportsController } from './financial-reports.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      JournalBatch,
      JournalEntry,
      Account,
      AccountType,
    ]),
  ],
  controllers: [
    GLController,
    AccountController,
    FinancialReportsController,
  ],
  providers: [GLService, AccountService, FinancialReportsService],
  exports: [GLService, AccountService, FinancialReportsService],
})
export class GLModule {}
