import { Module } from '@nestjs/common';
import { USERS_REPOSITORY } from './repository.token.js';
import { userRepository } from './users.repository.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

@Module({
  controllers: [UsersController],
  providers: [
    UsersService,
    {
      provide: USERS_REPOSITORY,
      useValue: userRepository,
    },
  ],
  exports: [UsersService],
})
export class UsersModule {}
