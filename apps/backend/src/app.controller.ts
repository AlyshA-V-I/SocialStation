
import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getHello(): string {
    return 'SocialStation API funcionando!';
  }

  @Get('health')
  getHealth() {
    return {
      status: 'online',
      application: 'SocialStation',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
    };
  }
}
