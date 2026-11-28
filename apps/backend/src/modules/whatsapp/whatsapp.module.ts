import { Module } from '@nestjs/common';

import { WHATSAPP_GATEWAY } from './whatsapp.constants.js';
import { WHATSAPP_WEBHOOK_IDEMPOTENCY } from './whatsapp-webhook.constants.js';

import { WhatsAppController } from './whatsapp.controller.js';
import { WhatsAppWebhookController } from './infrastructure/webhooks/whatsapp-webhook.controller.js';

import { WhatsAppSessionService } from './application/services/whatsapp-session.service.js';
import { WebhookIdempotencyService } from './application/services/webhook-idempotency.service.js';
import { WhatsAppWebhookProcessor } from './application/services/whatsapp-webhook-processor.service.js';

import { CreateSessionUseCase } from './application/use-cases/create-session.use-case.js';
import { GetSessionsUseCase } from './application/use-cases/get-sessions.use-case.js';
import { ConnectSessionUseCase } from './application/use-cases/connect-session.use-case.js';
import { DisconnectSessionUseCase } from './application/use-cases/disconnect-session.use-case.js';
import { SendTextMessageUseCase } from './application/use-cases/send-text-message.use-case.js';

import { OpenWAClient } from './infrastructure/clients/openwa.client.js';
import { OpenWAGateway } from './infrastructure/gateways/openwa/openwa.gateway.js';

import { PrismaWebhookIdempotencyStore } from './infrastructure/webhooks/prisma-webhook-idempotency.store.js';
import { WebhookSignatureService } from './infrastructure/webhooks/webhook-signature.service.js';
import { WebhookPayloadValidator } from './infrastructure/webhooks/webhook-payload.validator.js';
import { OpenWAWebhookService } from './infrastructure/webhooks/openwa-webhook.service.js';

@Module({
  controllers: [WhatsAppController, WhatsAppWebhookController],

  providers: [
    OpenWAClient,
    OpenWAGateway,

    {
      provide: WHATSAPP_GATEWAY,
      useExisting: OpenWAGateway,
    },

    WhatsAppSessionService,

    CreateSessionUseCase,
    GetSessionsUseCase,
    ConnectSessionUseCase,
    DisconnectSessionUseCase,
    SendTextMessageUseCase,

    WebhookSignatureService,
    WebhookPayloadValidator,
    OpenWAWebhookService,

    PrismaWebhookIdempotencyStore,
    {
      provide: WHATSAPP_WEBHOOK_IDEMPOTENCY,
      useExisting: PrismaWebhookIdempotencyStore,
    },

    WebhookIdempotencyService,
    WhatsAppWebhookProcessor,
  ],

  exports: [
    WhatsAppSessionService,
    WebhookSignatureService,
    WebhookPayloadValidator,
    WebhookIdempotencyService,
    WhatsAppWebhookProcessor,
    OpenWAWebhookService,
  ],
})
export class WhatsAppModule {}