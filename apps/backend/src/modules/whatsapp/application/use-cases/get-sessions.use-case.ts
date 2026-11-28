import { Inject, Injectable } from '@nestjs/common';

import { PrismaService } from '../../../../database/prisma/prisma.service.js';

import { WHATSAPP_GATEWAY } from '../../whatsapp.constants.js';

import type { WhatsAppGateway } from '../../domain/interfaces/whatsapp-gateway.interface.js';

import type { WhatsAppSession } from '../../domain/types/whatsapp-gateway.types.js';

@Injectable()
export class GetSessionsUseCase {
  constructor(
    @Inject(WHATSAPP_GATEWAY)
    private readonly whatsappGateway: WhatsAppGateway,

    private readonly prisma: PrismaService,
  ) {}

  async execute(): Promise<WhatsAppSession[]> {
    const sessions = await this.whatsappGateway.getSessions();

    for (const session of sessions) {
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

    return sessions;
  }
}