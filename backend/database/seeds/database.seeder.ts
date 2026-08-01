import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

// Entities
import { User } from '../../src/modules/users/entities/user.entity';
import { Role } from '../../src/modules/roles/entities/role.entity';
import { Permission } from '../../src/modules/roles/entities/permission.entity';
import { AccountType } from '../../src/modules/gl/entities/account-type.entity';
import { Account } from '../../src/modules/gl/entities/account.entity';
import { Donor } from '../../src/modules/fund-accounting/entities/donor.entity';
import { FundingAgreement } from '../../src/modules/fund-accounting/entities/funding-agreement.entity';
import { Fund } from '../../src/modules/fund-accounting/entities/fund.entity';
import { Organization } from '../../src/modules/organization/entities/organization.entity';

@Injectable()
export class DatabaseSeeder {
  private readonly logger = new Logger(DatabaseSeeder.name);

  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Role) private roleRepo: Repository<Role>,
    @InjectRepository(Permission) private permissionRepo: Repository<Permission>,
    @InjectRepository(AccountType) private accountTypeRepo: Repository<AccountType>,
    @InjectRepository(Account) private accountRepo: Repository<Account>,
    @InjectRepository(Donor) private donorRepo: Repository<Donor>,
    @InjectRepository(FundingAgreement) private agreementRepo: Repository<FundingAgreement>,
    @InjectRepository(Fund) private fundRepo: Repository<Fund>,
    @InjectRepository(Organization) private orgRepo: Repository<Organization>,
  ) {}

  async seed() {
    this.logger.log('Starting database seeding...');

    await this.seedOrganizations();
    await this.seedRolesAndPermissions();
    await this.seedUsers();
    await this.seedAccountTypes();
    await this.seedChartOfAccounts();
    await this.seedDonors();
    await this.seedFundingAgreements();
    await this.seedFunds();

    this.logger.log('Database seeding completed!');
  }

  private async seedOrganizations() {
    const existing = await this.orgRepo.findOne({ where: {} });
    if (existing) {
      this.logger.log('Organizations already seeded');
      return;
    }

    const org = this.orgRepo.create({
      name_ar: 'منظمة الأمل الإنسانية',
      name_en: 'Al Amal Humanitarian Organization',
      registration_number: 'YEM-2015-001',
      fiscal_year_start: new Date('2026-01-01'),
      base_currency: 'YER',
      secondary_currency: 'USD',
      is_active: true,
    });

    await this.orgRepo.save(org);
    this.logger.log('Organizations seeded');
  }

  private async seedRolesAndPermissions() {
    // Check if roles already exist
    const existingRoles = await this.roleRepo.find();
    if (existingRoles.length > 0) {
      this.logger.log('Roles and permissions already seeded');
      return;
    }

    // Create permissions
    const permissions = [
      // GL Permissions
      { code: 'gl.view', name_ar: 'عرض القيود المحاسبية', name_en: 'View Journal Entries', module: 'gl' },
      { code: 'gl.create', name_ar: 'إنشاء قيود محاسبية', name_en: 'Create Journal Entries', module: 'gl' },
      { code: 'gl.edit', name_ar: 'تعديل القيود المحاسبية', name_en: 'Edit Journal Entries', module: 'gl' },
      { code: 'gl.post', name_ar: 'ترحيل القيود', name_en: 'Post Journal Entries', module: 'gl' },
      { code: 'gl.reverse', name_ar: 'إلغاء القيود', name_en: 'Reverse Journal Entries', module: 'gl' },
      // Fund Permissions
      { code: 'fund.view', name_ar: 'عرض الصناديق', name_en: 'View Funds', module: 'fund' },
      { code: 'fund.create', name_ar: 'إنشاء صناديق', name_en: 'Create Funds', module: 'fund' },
      { code: 'fund.edit', name_ar: 'تعديل صناديق', name_en: 'Edit Funds', module: 'fund' },
      // Budget Permissions
      { code: 'budget.view', name_ar: 'عرض الميزانيات', name_en: 'View Budgets', module: 'budget' },
      { code: 'budget.create', name_ar: 'إنشاء ميزانيات', name_en: 'Create Budgets', module: 'budget' },
      // HR Permissions
      { code: 'hr.view', name_ar: 'عرض الموظفين', name_en: 'View Employees', module: 'hr' },
      { code: 'hr.create', name_ar: 'إضافة موظفين', name_en: 'Create Employees', module: 'hr' },
      // Payroll Permissions
      { code: 'payroll.view', name_ar: 'عرض الرواتب', name_en: 'View Payroll', module: 'payroll' },
      { code: 'payroll.process', name_ar: 'معالجة الرواتب', name_en: 'Process Payroll', module: 'payroll' },
      // Admin Permissions
      { code: 'admin.users', name_ar: 'إدارة المستخدمين', name_en: 'Manage Users', module: 'admin' },
      { code: 'admin.roles', name_ar: 'إدارة الصلاحيات', name_en: 'Manage Roles', module: 'admin' },
    ];

    const savedPermissions: Permission[] = [];
    for (const perm of permissions) {
      const permission = this.permissionRepo.create(perm);
      savedPermissions.push(await this.permissionRepo.save(permission));
    }

    // Create roles
    const adminRole = this.roleRepo.create({
      name: 'admin',
      name_ar: 'مدير النظام',
      name_en: 'System Administrator',
      description: 'Full system access',
      is_system_role: true,
      permissions: savedPermissions,
    });
    await this.roleRepo.save(adminRole);

    const financeRole = this.roleRepo.create({
      name: 'finance_manager',
      name_ar: 'مدير المالية',
      name_en: 'Finance Manager',
      description: 'Finance department manager',
      is_system_role: true,
      permissions: savedPermissions.filter(p => ['gl.view', 'gl.create', 'gl.edit', 'gl.post', 'fund.view', 'fund.create', 'budget.view', 'budget.create', 'payroll.view', 'payroll.process'].includes(p.code)),
    });
    await this.roleRepo.save(financeRole);

    const accountantRole = this.roleRepo.create({
      name: 'accountant',
      name_ar: 'محاسب',
      name_en: 'Accountant',
      description: 'Accounting staff',
      is_system_role: true,
      permissions: savedPermissions.filter(p => ['gl.view', 'gl.create', 'fund.view', 'budget.view', 'payroll.view'].includes(p.code)),
    });
    await this.roleRepo.save(accountantRole);

    const viewerRole = this.roleRepo.create({
      name: 'viewer',
      name_ar: 'مراقب',
      name_en: 'Viewer',
      description: 'Read-only access',
      is_system_role: true,
      permissions: savedPermissions.filter(p => ['gl.view', 'fund.view', 'budget.view', 'hr.view', 'payroll.view'].includes(p.code)),
    });
    await this.roleRepo.save(viewerRole);

    this.logger.log('Roles and permissions seeded');
  }

  private async seedUsers() {
    const existingUsers = await this.userRepo.find();
    if (existingUsers.length > 0) {
      this.logger.log('Users already seeded');
      return;
    }

    const adminRole = await this.roleRepo.findOne({ where: { name: 'admin' } });
    const financeRole = await this.roleRepo.findOne({ where: { name: 'finance_manager' } });

    const passwordHash = await bcrypt.hash('Admin@123', 10);

    // Create admin user
    const adminUser = this.userRepo.create({
      email: 'admin@thamarat.org',
      password_hash: passwordHash,
      first_name_ar: 'أحمد',
      first_name_en: 'Ahmad',
      last_name_ar: 'محمد',
      last_name_en: 'Mohammed',
      phone: '+967777123456',
      is_active: true,
      roles: [adminRole!],
    });
    await this.userRepo.save(adminUser);

    // Create finance manager user
    const financeUser = this.userRepo.create({
      email: 'finance@thamarat.org',
      password_hash: passwordHash,
      first_name_ar: 'فاطمة',
      first_name_en: 'Fatima',
      last_name_ar: 'علي',
      last_name_en: 'Ali',
      phone: '+967777654321',
      is_active: true,
      roles: [financeRole!],
    });
    await this.userRepo.save(financeUser);

    this.logger.log('Users seeded');
  }

  private async seedAccountTypes() {
    const existing = await this.accountTypeRepo.find();
    if (existing.length > 0) {
      this.logger.log('Account types already seeded');
      return;
    }

    const types = [
      { name: 'asset', name_ar: 'الأصول', name_en: 'Assets', category: 'asset', normal_balance: 'debit', display_order: 1 },
      { name: 'liability', name_ar: 'الخصوم', name_en: 'Liabilities', category: 'liability', normal_balance: 'credit', display_order: 2 },
      { name: 'equity', name_ar: 'حقوق الملكية', name_en: 'Equity', category: 'equity', normal_balance: 'credit', display_order: 3 },
      { name: 'revenue', name_ar: 'الإيرادات', name_en: 'Revenue', category: 'revenue', normal_balance: 'credit', display_order: 4 },
      { name: 'expense', name_ar: 'المصروفات', name_en: 'Expenses', category: 'expense', normal_balance: 'debit', display_order: 5 },
    ];

    for (const type of types) {
      await this.accountTypeRepo.save(this.accountTypeRepo.create(type));
    }

    this.logger.log('Account types seeded');
  }

  private async seedChartOfAccounts() {
    const existing = await this.accountRepo.find();
    if (existing.length > 0) {
      this.logger.log('Chart of accounts already seeded');
      return;
    }

    const assetType = await this.accountTypeRepo.findOne({ where: { name: 'asset' } });
    const liabilityType = await this.accountTypeRepo.findOne({ where: { name: 'liability' } });
    const equityType = await this.accountTypeRepo.findOne({ where: { name: 'equity' } });
    const revenueType = await this.accountTypeRepo.findOne({ where: { name: 'revenue' } });
    const expenseType = await this.accountTypeRepo.findOne({ where: { name: 'expense' } });

    const accounts = [
      // Assets
      { code: '1100', name_ar: 'النقدية', name_en: 'Cash', account_type_id: assetType?.id, level: 0, is_control_account: true },
      { code: '1110', name_ar: 'الصندوق', name_en: 'Petty Cash', account_type_id: assetType?.id, level: 1, is_control_account: true },
      { code: '1120', name_ar: 'البنك - حساب جاري', name_en: 'Bank - Current Account', account_type_id: assetType?.id, level: 1, is_control_account: true },
      { code: '1200', name_ar: 'المدينون', name_en: 'Accounts Receivable', account_type_id: assetType?.id, level: 0, is_control_account: true },
      { code: '1300', name_ar: 'المخزون', name_en: 'Inventory', account_type_id: assetType?.id, level: 0, is_control_account: true },
      { code: '1400', name_ar: 'الأصول الثابتة', name_en: 'Fixed Assets', account_type_id: assetType?.id, level: 0, is_control_account: true },
      { code: '1500', name_ar: 'مجمع الإهلاك', name_en: 'Accumulated Depreciation', account_type_id: assetType?.id, level: 0, is_control_account: true, allows_transactions: false },

      // Liabilities
      { code: '2100', name_ar: 'الدائنون', name_en: 'Accounts Payable', account_type_id: liabilityType?.id, level: 0, is_control_account: true },
      { code: '2200', name_ar: 'السلف المستلمة', name_en: 'Advances Received', account_type_id: liabilityType?.id, level: 0, is_control_account: true },
      { code: '2300', name_ar: 'الرواتب المستحقة', name_en: 'Accrued Salaries', account_type_id: liabilityType?.id, level: 0, is_control_account: true },
      { code: '2400', name_ar: 'ضرائب مستحقة', name_en: 'Taxes Payable', account_type_id: liabilityType?.id, level: 0, is_control_account: true },

      // Equity
      { code: '3100', name_ar: 'رأس المال', name_en: 'Capital', account_type_id: equityType?.id, level: 0, is_control_account: true },
      { code: '3200', name_ar: 'الأرباح المحتجزة', name_en: 'Retained Earnings', account_type_id: equityType?.id, level: 0, is_control_account: true },
      { code: '3300', name_ar: 'صافي Assets/الخصوم', name_en: 'Net Assets', account_type_id: equityType?.id, level: 0, is_control_account: true },

      // Revenue
      { code: '4100', name_ar: 'إيرادات المشاريع', name_en: 'Project Revenue', account_type_id: revenueType?.id, level: 0, is_control_account: true },
      { code: '4200', name_ar: 'تبرعات ونحح', name_en: 'Donations and Grants', account_type_id: revenueType?.id, level: 0, is_control_account: true },
      { code: '4300', name_ar: 'أخرى إيرادات', name_en: 'Other Income', account_type_id: revenueType?.id, level: 0, is_control_account: true },

      // Expenses
      { code: '5100', name_ar: 'رواتب ومزايا', name_en: 'Salaries and Benefits', account_type_id: expenseType?.id, level: 0, is_control_account: true },
      { code: '5200', name_ar: 'مستلزمات مكتبية', name_en: 'Office Supplies', account_type_id: expenseType?.id, level: 0, is_control_account: true },
      { code: '5300', name_ar: 'السفر والتنقل', name_en: 'Travel and Transportation', account_type_id: expenseType?.id, level: 0, is_control_account: true },
      { code: '5400', name_ar: 'الاتصالات', name_en: 'Communications', account_type_id: expenseType?.id, level: 0, is_control_account: true },
      { code: '5500', name_ar: 'الصيانة والإصلاح', name_en: 'Maintenance and Repairs', account_type_id: expenseType?.id, level: 0, is_control_account: true },
      { code: '5600', name_ar: 'تكاليف البرنامج', name_en: 'Program Costs', account_type_id: expenseType?.id, level: 0, is_control_account: true },
      { code: '5700', name_ar: 'مصروفات إدارية', name_en: 'Administrative Expenses', account_type_id: expenseType?.id, level: 0, is_control_account: true },
      { code: '5800', name_ar: 'الإهلاك', name_en: 'Depreciation', account_type_id: expenseType?.id, level: 0, is_control_account: true },
    ];

    for (const account of accounts) {
      await this.accountRepo.save(this.accountRepo.create(account));
    }

    this.logger.log('Chart of accounts seeded');
  }

  private async seedDonors() {
    const existing = await this.donorRepo.find();
    if (existing.length > 0) {
      this.logger.log('Donors already seeded');
      return;
    }

    const donors = [
      {
        name_ar: 'برنامج الأمم المتحدة الإنمائي',
        name_en: 'UNDP',
        code: 'UNDP',
        donor_type: 'un',
        contact_person: 'John Smith',
        contact_email: 'john.smith@undp.org',
        contact_phone: '+966112345678',
        is_active: true,
      },
      {
        name_ar: 'منظمة الأمم المتحدة للطفولة',
        name_en: 'UNICEF',
        code: 'UNICEF',
        donor_type: 'un',
        contact_person: 'Sarah Johnson',
        contact_email: 'sarah.j@unicef.org',
        is_active: true,
      },
      {
        name_ar: 'الوكالة الأمريكية للتنمية الدولية',
        name_en: 'USAID',
        code: 'USAID',
        donor_type: 'usaid',
        contact_person: 'Michael Brown',
        contact_email: 'mbrown@usaid.gov',
        is_active: true,
      },
      {
        name_ar: 'المفوضية الأوروبية للمساعدة الإنسانية',
        name_en: 'ECHO',
        code: 'ECHO',
        donor_type: 'echo',
        contact_person: 'Anna Mueller',
        contact_email: 'anna.mueller@echo.europa.eu',
        is_active: true,
      },
      {
        name_ar: 'الوكالة الألمانية للتعاون الدولي',
        name_en: 'GIZ',
        code: 'GIZ',
        donor_type: 'giz',
        contact_person: 'Hans Weber',
        contact_email: 'hans.weber@giz.de',
        is_active: true,
      },
    ];

    for (const donor of donors) {
      await this.donorRepo.save(this.donorRepo.create(donor));
    }

    this.logger.log('Donors seeded');
  }

  private async seedFundingAgreements() {
    const existing = await this.agreementRepo.find();
    if (existing.length > 0) {
      this.logger.log('Funding agreements already seeded');
      return;
    }

    const undp = await this.donorRepo.findOne({ where: { code: 'UNDP' } });
    const unicef = await this.donorRepo.findOne({ where: { code: 'UNICEF' } });

    const agreements = [
      {
        donor_id: undp?.id,
        agreement_number: 'AGR-2026-0001',
        title_ar: 'مشروع الدعم الغذائي الطارئ لمأرب',
        title_en: 'Emergency Food Support Project for Marib',
        description: 'Emergency food assistance for displaced populations',
        total_amount: 500000,
        currency: 'USD',
        start_date: new Date('2026-01-01'),
        end_date: new Date('2026-12-31'),
        reporting_frequency: 'quarterly',
        status: 'active',
        indirect_cost_rate: 8,
      },
      {
        donor_id: unicef?.id,
        agreement_number: 'AGR-2026-0002',
        title_ar: 'برنامج حماية الأطفال',
        title_en: 'Child Protection Program',
        description: 'Protection services for children affected by conflict',
        total_amount: 250000,
        currency: 'USD',
        start_date: new Date('2026-03-01'),
        end_date: new Date('2027-02-28'),
        reporting_frequency: 'quarterly',
        status: 'active',
        indirect_cost_rate: 10,
      },
    ];

    for (const agreement of agreements) {
      await this.agreementRepo.save(this.agreementRepo.create(agreement));
    }

    this.logger.log('Funding agreements seeded');
  }

  private async seedFunds() {
    const existing = await this.fundRepo.find();
    if (existing.length > 0) {
      this.logger.log('Funds already seeded');
      return;
    }

    const agreement1 = await this.agreementRepo.findOne({ where: { agreement_number: 'AGR-2026-0001' } });

    const funds = [
      {
        funding_agreement_id: agreement1?.id,
        fund_number: 'FUND-2026-0001',
        name_ar: 'صندوق الغذاء الطارئ - المرحلة الأولى',
        name_en: 'Emergency Food Fund - Phase 1',
        fund_type: 'restricted',
        restriction_type: 'donor',
        total_amount: 500000,
        available_amount: 350000,
        committed_amount: 100000,
        spent_amount: 50000,
        currency: 'USD',
        start_date: new Date('2026-01-01'),
        end_date: new Date('2026-12-31'),
        status: 'active',
      },
      {
        fund_number: 'FUND-2026-0002',
        name_ar: 'صندوق العمليات العامة',
        name_en: 'General Operations Fund',
        fund_type: 'unrestricted',
        restriction_type: null,
        total_amount: 100000,
        available_amount: 75000,
        committed_amount: 20000,
        spent_amount: 5000,
        currency: 'USD',
        status: 'active',
      },
    ];

    for (const fund of funds) {
      await this.fundRepo.save(this.fundRepo.create(fund));
    }

    this.logger.log('Funds seeded');
  }
}
