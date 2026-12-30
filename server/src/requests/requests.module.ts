import { Module } from '@nestjs/common';
import { CatalogModule } from '../catalog/catalog.module.js';
import { serviceRequestRepository } from './requests.repository.js';
import { RequestsController } from './requests.controller.js';
import { RequestsService } from './requests.service.js';
import { REQUEST_REPOSITORY } from './repository.token.js';

@Module({
  imports: [CatalogModule],
  controllers: [RequestsController],
  providers: [
    RequestsService,
    {
      provide: REQUEST_REPOSITORY,
      useValue: serviceRequestRepository,
    },
  ],
  exports: [RequestsService],
})
export class RequestsModule {}
