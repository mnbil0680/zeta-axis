import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AccountRequestsModule } from './account-requests/account-requests.module.js';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { RequestsModule } from './requests/requests.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    UsersModule,
    AuthModule,
    AccountRequestsModule,
    DashboardModule,
    CatalogModule,
    OrdersModule,
    RequestsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
