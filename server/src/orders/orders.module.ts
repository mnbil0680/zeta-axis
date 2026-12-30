import { Module } from '@nestjs/common';
import { CatalogModule } from '../catalog/catalog.module.js';
import { orderRepository } from './orders.repository.js';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { ORDER_REPOSITORY } from './repository.token.js';

@Module({
  imports: [CatalogModule],
  controllers: [OrdersController],
  providers: [
    OrdersService,
    {
      provide: ORDER_REPOSITORY,
      useValue: orderRepository,
    },
  ],
  exports: [OrdersService],
})
export class OrdersModule {}
