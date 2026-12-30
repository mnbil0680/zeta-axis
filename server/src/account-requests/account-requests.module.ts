import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { AccountRequestsController } from './account-requests.controller.js';
import { AccountRequestsService } from './account-requests.service.js';
import { accountRequestRepository } from './account-requests.repository.js';
import { ACCOUNT_REQUEST_REPOSITORY } from './repository.token.js';

@Module({
  imports: [UsersModule],
  controllers: [AccountRequestsController],
  providers: [
    AccountRequestsService,
    {
      provide: ACCOUNT_REQUEST_REPOSITORY,
      useValue: accountRequestRepository,
    },
  ],
  exports: [AccountRequestsService],
})
export class AccountRequestsModule {}
