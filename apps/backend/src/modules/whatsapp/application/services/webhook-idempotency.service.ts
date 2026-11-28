import { Inject, Injectable } from '@nestjs/common';

import { WHATSAPP_WEBHOOK_IDEMPOTENCY } from '../../whatsapp-webhook.constants.js';

import type {
  WebhookIdempotencyEvent,
  WebhookIdempotencyInterface,
} from '../../domain/interfaces/webhook-idempotency.interface.js';

@Injectable()
export class WebhookIdempotencyService {
  constructor(
    @Inject(WHATSAPP_WEBHOOK_IDEMPOTENCY)
    private readonly idempotencyStore: WebhookIdempotencyInterface,
  ) {}

  async process(
    event: WebhookIdempotencyEvent,
    handler: () => Promise<void>,
  ): Promise<boolean> {
    const status = await this.idempotencyStore.claim(event);

    if (status !== 'claimed') {
      return false;
    }

    try {
      await handler();
    } catch (error) {
      await this.idempotencyStore.release(event.idempotencyKey);
      throw error;
    }

    await this.idempotencyStore.markProcessed(event.idempotencyKey);

    return true;
  }
}