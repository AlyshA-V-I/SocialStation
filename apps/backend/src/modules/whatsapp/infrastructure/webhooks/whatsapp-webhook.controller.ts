import {
  BadRequestException,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';

import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';

import { WebhookIdempotencyService } from '../../application/services/webhook-idempotency.service.js';
import { WhatsAppWebhookProcessor } from '../../application/services/whatsapp-webhook-processor.service.js';
import { WebhookSignatureService } from './webhook-signature.service.js';
import { WebhookPayloadValidator } from './webhook-payload.validator.js';

import type { WebhookIdempotencyEvent } from '../../domain/interfaces/webhook-idempotency.interface.js';

@Controller('whatsapp/webhooks')
export class WhatsAppWebhookController {
  constructor(
    private readonly webhookSignatureService: WebhookSignatureService,
    private readonly webhookPayloadValidator: WebhookPayloadValidator,
    private readonly webhookIdempotencyService: WebhookIdempotencyService,
    private readonly webhookProcessor: WhatsAppWebhookProcessor,
  ) {}

  @Post('openwa')
  @HttpCode(HttpStatus.OK)
  async receiveOpenWAWebhook(
    @Req() request: RawBodyRequest<Request>,
    @Headers('x-openwa-signature') signature?: string,
  ) {
    this.webhookSignatureService.verify(request.rawBody, signature);

    if (!this.webhookPayloadValidator.validate(request.body)) {
      throw new BadRequestException(
        'Payload do webhook inválido ou em formato não reconhecido.',
      );
    }

    const webhook = request.body;

    const event: WebhookIdempotencyEvent = {
      idempotencyKey: webhook.idempotencyKey,
      deliveryId: webhook.deliveryId,
      sessionId: webhook.sessionId,
      event: webhook.event,
      payload: webhook.data,
    };

    const processed = await this.webhookIdempotencyService.process(
      event,
      async () => {
        await this.webhookProcessor.process(event);
      },
    );

    return {
      received: true,
      processed,
      duplicate: !processed,
      event: webhook.event,
      deliveryId: webhook.deliveryId,
      message: processed
        ? 'Webhook autenticado e processado com sucesso.'
        : 'Webhook duplicado identificado; nenhum novo processamento foi executado.',
    };
  }
}