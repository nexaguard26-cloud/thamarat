import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:8080',
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // API prefix
  app.setGlobalPrefix('api/v1');

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Thamarat ERP API')
    .setDescription(
      'Accounting ERP System for Humanitarian Organizations - متوافق مع متطلبات المانحين الدوليين',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', 'Authentication & Authorization')
    .addTag('gl', 'General Ledger - المحاسبة العامة')
    .addTag('funds', 'Fund Accounting - إدارة الصناديق')
    .addTag('budget', 'Budget Management - إدارة الميزانيات')
    .addTag('procurement', 'Procurement - المشتريات')
    .addTag('inventory', 'Inventory - المخازن')
    .addTag('hr', 'Human Resources - الموارد البشرية')
    .addTag('payroll', 'Payroll - الرواتب')
    .addTag('assets', 'Fixed Assets - الأصول الثابتة')
    .addTag('reports', 'Reports - التقارير')
    .addTag('audit', 'Audit Trail - سجل التدقيق')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Thamarat ERP API running on port ${port}`);
  console.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
}

bootstrap();
