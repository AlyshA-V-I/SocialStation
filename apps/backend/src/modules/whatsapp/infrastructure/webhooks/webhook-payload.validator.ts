import { Injectable } from '@nestjs/common';

import {
  OPENWA_WEBHOOK_EVENTS,
  type OpenWAWebhookDelivery,
} from '../../domain/types/whatsapp-webhook.types.js';

@Injectable()
export class WebhookPayloadValidator {
  validate(payload: unknown): payload is OpenWAWebhookDelivery {
    if (
      typeof payload !== 'object' ||
      payload === null ||
      Array.isArray(payload)
    ) {
      return false;
    }

    const delivery = payload as Record<string, unknown>;

    // O evento "test" é utilizado pelo endpoint oficial
    // de teste de entrega de webhooks do OpenWA.
    const isTestEvent = delivery.event === 'test';

    const isKnownEvent =
      typeof delivery.event === 'string' &&
      OPENWA_WEBHOOK_EVENTS.includes(
        delivery.event as (typeof OPENWA_WEBHOOK_EVENTS)[number],
      );

    if (!isTestEvent && !isKnownEvent) {
      return false;
    }

    if (
      typeof delivery.timestamp !== 'string' ||
      Number.isNaN(Date.parse(delivery.timestamp))
    ) {
      return false;
    }

    if (
      typeof delivery.sessionId !== 'string' ||
      delivery.sessionId.trim().length === 0
    ) {
      return false;
    }

    if (
      typeof delivery.idempotencyKey !== 'string' ||
      delivery.idempotencyKey.trim().length === 0
    ) {
      return false;
    }

    if (
      typeof delivery.deliveryId !== 'string' ||
      delivery.deliveryId.trim().length === 0
    ) {
      return false;
    }

    if (
      typeof delivery.data !== 'object' ||
      delivery.data === null ||
      Array.isArray(delivery.data)
    ) {
      return false;
    }

    return true;
  }
}
