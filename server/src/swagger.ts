import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('ZetaAxis API')
    .setDescription(
      'Backend API for the ZetaAxis storefront, order tracking, service requests, authentication and role-based dashboard.',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste the JWT returned by POST /api/auth/login.',
      },
      'bearer-auth',
    )
    .addTag('Storefront', 'Public catalog, services, shipping and site settings')
    .addTag('Orders', 'Guest checkout, tracking and role-based order management')
    .addTag('Service Requests', 'Public service requests and staff review')
    .addTag('Auth', 'Login, current user and password changes')
    .addTag('Users', 'SuperAdmin account management')
    .addTag('Account Requests', 'Public requests and SuperAdmin review workflow')
    .addTag('Dashboard', 'Permission-aware dashboard summary')
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, documentFactory, {
    jsonDocumentUrl: 'api/docs-json',
    swaggerOptions: { persistAuthorization: true },
  });
}
