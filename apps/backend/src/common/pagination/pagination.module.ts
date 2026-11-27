import { Module } from '@nestjs/common';

import { PaginationController } from './pagination.controller.js';
import { PaginationService } from './pagination.service.js';

@Module({
  controllers: [PaginationController],
  providers: [PaginationService],
  exports: [PaginationService],
})
export class PaginationModule {}
