import { Module } from '@nestjs/common';
import { AccountRequestsModule } from '../account-requests/account-requests.module.js';
import { OrdersModule } from '../orders/orders.module.js';
import { RequestsModule } from '../requests/requests.module.js';
import { UsersModule } from '../users/users.module.js';
import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

@Module({
  imports: [OrdersModule, RequestsModule, UsersModule, AccountRequestsModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
