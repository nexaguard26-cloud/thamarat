import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Report } from './entities/report.entity';
import { ReportTemplate } from './entities/report-template.entity';
import { GeneratedReport } from './entities/generated-report.entity';

@Injectable()
export class ReportingService {
  constructor(
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
    @InjectRepository(ReportTemplate)
    private templateRepository: Repository<ReportTemplate>,
    @InjectRepository(GeneratedReport)
    private generatedReportRepository: Repository<GeneratedReport>,
  ) {}

  /**
   * Get all report templates
   */
  async findAllTemplates(donorType?: string) {
    const where: any = { is_active: true };
    if (donorType) {
      where.donor_type = donorType;
    }
    return this.templateRepository.find({
      where,
      order: { name_ar: 'ASC' },
    });
  }

  /**
   * Get report template by ID
   */
  async findTemplate(id: string): Promise<ReportTemplate> {
    const template = await this.templateRepository.findOne({ where: { id } });
    if (!template) {
      throw new NotFoundException(`Template with ID ${id} not found`);
    }
    return template;
  }

  /**
   * Generate a report based on template
   */
  async generateReport(
    templateId: string,
    parameters: any,
    userId: string,
  ): Promise<GeneratedReport> {
    const template = await this.findTemplate(templateId);

    // Generate report number
    const lastReport = await this.generatedReportRepository.find({
      order: { generated_at: 'DESC' },
      take: 1,
    });
    const reportSeq = lastReport.length > 0
      ? parseInt(lastReport[0].report_number.split('-').pop() || '0') + 1
      : 1;
    const reportNumber = `RPT-${new Date().getFullYear()}-${String(reportSeq).padStart(6, '0')}`;

    // Create generated report record
    const generatedReport = this.generatedReportRepository.create({
      template_id: templateId,
      report_number: reportNumber,
      report_name: template.name_ar,
      parameters,
      period_start: parameters.startDate,
      period_end: parameters.endDate,
      generated_by: userId,
      file_format: parameters.format || 'pdf',
      status: 'completed',
    });

    return this.generatedReportRepository.save(generatedReport);
  }

  /**
   * Get donor-specific templates
   */
  async getDonorTemplates() {
    const donorTypes = ['undp', 'unicef', 'usaid', 'echo', 'fcdo', 'giz'];

    const templates = await Promise.all(
      donorTypes.map(async (type) => {
        const typeTemplates = await this.templateRepository.find({
          where: { donor_type: type, is_active: true },
        });
        return { donor_type: type, templates: typeTemplates };
      }),
    );

    return templates;
  }

  /**
   * Create default donor templates
   */
  async createDefaultTemplates(): Promise<void> {
    const defaultTemplates = [
      {
        code: 'UNDP-FINANCIAL',
        name_ar: 'التقرير المالي لـ UNDP',
        name_en: 'UNDP Financial Report',
        donor_type: 'undp',
        template_config: {
          sections: [
            { name: 'financial_summary', title_ar: 'الملخص المالي', title_en: 'Financial Summary' },
            { name: 'expenditure_by_category', title_ar: 'المصروفات حسب الفئة', title_en: 'Expenditure by Category' },
            { name: 'budget_vs_actual', title_ar: 'الميزانية مقابل الفعلي', title_en: 'Budget vs Actual' },
            { name: 'fund_utilization', title_ar: 'استخدام الأموال', title_en: 'Fund Utilization' },
          ],
          format: 'excel',
        },
      },
      {
        code: 'USAID-FFR',
        name_ar: 'التقرير المالي الفيدرالي لـ USAID',
        name_en: 'USAID Federal Financial Report',
        donor_type: 'usaid',
        template_config: {
          sections: [
            { name: 'federal_financial_status', title_ar: 'الحالة المالية الفيدرالية', title_en: 'Federal Financial Status' },
            { name: 'cumulative_expenditures', title_ar: 'المصروفات التراكمية', title_en: 'Cumulative Expenditures' },
            { name: 'fund_balance', title_ar: 'رصيد الصندوق', title_en: 'Fund Balance' },
          ],
          format: 'excel',
        },
      },
      {
        code: 'ECHO-SINGLE-FORM',
        name_ar: 'نموذج ECHO الموحد',
        name_en: 'ECHO Single Form',
        donor_type: 'echo',
        template_config: {
          sections: [
            { name: 'general_information', title_ar: 'المعلومات العامة', title_en: 'General Information' },
            { name: 'financial_reporting', title_ar: 'التقرير المالي', title_en: 'Financial Reporting' },
            { name: 'narrative_report', title_ar: 'التقرير السردي', title_en: 'Narrative Report' },
          ],
          format: 'excel',
        },
      },
      {
        code: 'FCDO-VFM',
        name_ar: 'تقرير القيمة مقابل المال لـ FCDO',
        name_en: 'FCDO Value for Money Report',
        donor_type: 'fcdo',
        template_config: {
          sections: [
            { name: 'vfm_analysis', title_ar: 'تحليل القيمة مقابل المال', title_en: 'Value for Money Analysis' },
            { name: 'cost_effectiveness', title_ar: 'الفعالية من حيث التكلفة', title_en: 'Cost Effectiveness' },
          ],
          format: 'pdf',
        },
      },
      {
        code: 'IPSAS-FINANCIAL',
        name_ar: 'القوائم المالية حسب معايير IPSAS',
        name_en: 'IPSAS Financial Statements',
        donor_type: 'custom',
        template_config: {
          sections: [
            { name: 'statement_financial_position', title_ar: 'بيان المركز المالي', title_en: 'Statement of Financial Position' },
            { name: 'statement_financial_performance', title_ar: 'بيان الأداء المالي', title_en: 'Statement of Financial Performance' },
            { name: 'statement_cash_flows', title_ar: 'بيان التدفقات النقدية', title_en: 'Statement of Cash Flows' },
          ],
          format: 'pdf',
        },
      },
      {
        code: 'GRANT-UTILIZATION',
        name_ar: 'تقرير استخدام المنحة',
        name_en: 'Grant Utilization Report',
        donor_type: 'custom',
        template_config: {
          sections: [
            { name: 'grant_summary', title_ar: 'ملخص المنحة', title_en: 'Grant Summary' },
            { name: 'budget_utilization', title_ar: 'استخدام الميزانية', title_en: 'Budget Utilization' },
          ],
          format: 'excel',
        },
      },
    ];

    for (const template of defaultTemplates) {
      const existing = await this.templateRepository.findOne({
        where: { code: template.code },
      });

      if (!existing) {
        const newTemplate = this.templateRepository.create(template);
        await this.templateRepository.save(newTemplate);
      }
    }
  }

  // Basic CRUD for reports
  async findAll(options?: { reportType?: string; status?: string }) {
    const queryBuilder = this.reportRepository.createQueryBuilder('report');

    if (options?.reportType) {
      queryBuilder.andWhere('report.report_type = :reportType', { reportType: options.reportType });
    }
    if (options?.status) {
      queryBuilder.andWhere('report.status = :status', { status: options.status });
    }

    return queryBuilder.orderBy('report.created_at', 'DESC').getMany();
  }

  async findOne(id: string): Promise<Report> {
    const report = await this.reportRepository.findOne({ where: { id } });
    if (!report) {
      throw new NotFoundException(`Report with ID ${id} not found`);
    }
    return report;
  }

  async create(data: Partial<Report>): Promise<Report> {
    const report = this.reportRepository.create(data);
    return this.reportRepository.save(report);
  }

  async update(id: string, data: Partial<Report>): Promise<Report> {
    const report = await this.findOne(id);
    Object.assign(report, data);
    return this.reportRepository.save(report);
  }

  async remove(id: string): Promise<void> {
    const report = await this.findOne(id);
    await this.reportRepository.remove(report);
  }
}
