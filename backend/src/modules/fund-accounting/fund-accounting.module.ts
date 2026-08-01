import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Fund } from './entities/fund.entity';
import { Donor } from './entities/donor.entity';
import { FundingAgreement } from './entities/funding-agreement.entity';
import { FundAccountingService } from './fund-accounting.service';
import { FundAccountingController } from './fund-accounting.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Fund, Donor, FundingAgreement]),
  ],
  controllers: [FundAccountingController],
  providers: [FundAccountingService],
  exports: [FundAccountingService],
})
export class FundAccountingModule {}
