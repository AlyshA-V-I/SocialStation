import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';

import { validate } from './config/env.validation.js';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

import { ApiResponseInterceptor } from './common/interceptors/api-response.interceptor.js';
import { ApiExceptionFilter } from './common/filters/api-exception.filter.js';
import { PaginationModule } from './common/pagination/pagination.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate,
    }),

    PaginationModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: ApiResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: ApiExceptionFilter,
    },
  ],
})
export class AppModule {}
