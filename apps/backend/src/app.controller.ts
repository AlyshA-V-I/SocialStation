import { Controller, Get } from '@nestjs/common';

import type { HealthResponse } from '@socialstation/contracts';

@Controller()
export class AppController {
  @Get()
  getHello(): string {
    return 'SocialStation API funcionando!';
  }

  @Get('health')
  getHealth(): HealthResponse {
    return {
      status: 'online',
      application: 'SocialStation',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
    };
  }
}
