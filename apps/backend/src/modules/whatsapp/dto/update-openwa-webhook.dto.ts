import {
  ArrayMaxSize,
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

import { OPENWA_WEBHOOK_EVENTS } from '../domain/types/whatsapp-webhook.types.js';

const ALLOWED_EVENTS = [
  ...OPENWA_WEBHOOK_EVENTS,
  '*',
];

export class UpdateOpenWAWebhookDto {
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty({
    message: 'Informe pelo menos um evento para o webhook.',
  })
  @ArrayMaxSize(27)
  @IsIn(ALLOWED_EVENTS, {
    each: true,
    message: 'Um ou mais eventos informados não são reconhecidos pelo OpenWA.',
  })
  events?: string[];

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(5)
  retryCount?: number;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}