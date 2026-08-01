import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { GLModule } from './modules/gl/gl.module';
import { FundAccountingModule } from './modules/fund-accounting/fund-accounting.module';
import { BudgetModule } from './modules/budget/budget.module';
import { ProcurementModule } from './modules/procurement/procurement.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { HRModule } from './modules/hr/hr.module';
import { PayrollModule } from './modules/payroll/payroll.module';
import { AssetsModule } from './modules/assets/assets.module';
import { ReportingModule } from './modules/reporting/reporting.module';
import { AuditModule } from './audit/audit.module';
import { OrganizationModule } from './modules/organization/organization.module';
import { CommonModule } from './common/common.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'thamarat_user'),
        password: configService.get('DB_PASSWORD', 'thamarat_secure_password'),
        database: configService.get('DB_DATABASE', 'thamarat'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: configService.get('NODE_ENV') === 'development',
        ssl:
          configService.get('NODE_ENV') === 'production'
            ? { rejectUnauthorized: false }
            : false,
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    RolesModule,
    OrganizationModule,
    GLModule,
    FundAccountingModule,
    BudgetModule,
    ProcurementModule,
    InventoryModule,
    HRModule,
    PayrollModule,
    AssetsModule,
    ReportingModule,
    AuditModule,
    CommonModule,
  ],
})
export class AppModule {}
