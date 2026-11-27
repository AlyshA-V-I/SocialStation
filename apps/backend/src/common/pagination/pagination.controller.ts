import { Controller, Get, Query } from '@nestjs/common';

import { PaginationService } from './pagination.service.js';
import { PaginationQueryDto } from './dto/pagination-query.dto.js';

interface DemoContact {
  id: number;
  name: string;
  email: string;
}

@Controller('pagination')
export class PaginationController {
  constructor(private readonly paginationService: PaginationService) {}

  @Get('demo')
  getDemo(@Query() query: PaginationQueryDto) {
    const contacts: DemoContact[] = Array.from({ length: 50 }, (_, index) => ({
      id: index + 1,
      name: `Contato ${index + 1}`,
      email: `contato${index + 1}@socialstation.local`,
    }));

    const options = this.paginationService.createOptions(query);

    const items = contacts.slice(options.skip, options.skip + options.take);

    return this.paginationService.createResult(items, contacts.length, options);
  }
}
