import { Inject, Injectable } from '@nestjs/common';

import { PrismaService } from '../../../../database/prisma/prisma.service.js';

import { WHATSAPP_GATEWAY } from '../../whatsapp.constants.js';

import type { WhatsAppGateway } from '../../domain/interfaces/whatsapp-gateway.interface.js';
import type { WebhookIdempotencyEvent } from '../../domain/interfaces/webhook-idempotency.interface.js';

@Injectable()
export class WhatsAppWebhookProcessor {
  constructor(
    @Inject(WHATSAPP_GATEWAY)
    private readonly whatsappGateway: WhatsAppGateway,

    private readonly prisma: PrismaService,
  ) {}

  async process(event: WebhookIdempotencyEvent): Promise<void> {
    if (!event.event.startsWith('session.')) {
      // O payload completo já foi persistido pelo mecanismo de idempotência.
      return;
    }

    const session = await this.whatsappGateway.getSession(event.sessionId);

    // A sessão pode ter sido removida no OpenWA antes da entrega do evento.
    if (!session) {
      return;
    }

    const connectedAt = session.connectedAt
      ? new Date(session.connectedAt)
      : null;

    await this.prisma.whatsAppSession.upsert({
      where: {
        id: session.id,
      },
      create: {
        id: session.id,
        name: session.name,
        status: session.status,
        phoneNumber: session.phoneNumber ?? null,
        connectedAt,
      },
      update: {
        name: session.name,
        status: session.status,
        ...(session.phoneNumber !== undefined
          ? { phoneNumber: session.phoneNumber }
          : {}),
        ...(session.connectedAt !== undefined
          ? { connectedAt }
          : {}),
      },
    });
  }
}