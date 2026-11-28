import { Inject, Injectable } from '@nestjs/common';

import { PrismaService } from '../../../../database/prisma/prisma.service.js';

import { WHATSAPP_GATEWAY } from '../../whatsapp.constants.js';

import type { WhatsAppGateway } from '../../domain/interfaces/whatsapp-gateway.interface.js';

import type {
  WhatsAppCreateSession,
  WhatsAppSession,
} from '../../domain/types/whatsapp-gateway.types.js';

@Injectable()
export class CreateSessionUseCase {
  constructor(
    @Inject(WHATSAPP_GATEWAY)
    private readonly whatsappGateway: WhatsAppGateway,

    private readonly prisma: PrismaService,
  ) {}

  async execute(session: WhatsAppCreateSession): Promise<WhatsAppSession> {
    const createdSession = await this.whatsappGateway.createSession(session);

    await this.prisma.whatsAppSession.create({
      data: {
        id: createdSession.id,
        name: createdSession.name,
        status: createdSession.status,
        phoneNumber: createdSession.phoneNumber ?? null,
        connectedAt: createdSession.connectedAt
          ? new Date(createdSession.connectedAt)
          : null,
      },
    });

    return createdSession;
  }
}