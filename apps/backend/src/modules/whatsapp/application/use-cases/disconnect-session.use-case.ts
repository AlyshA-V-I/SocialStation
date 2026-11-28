import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../../../../database/prisma/prisma.service.js';

import { WHATSAPP_GATEWAY } from '../../whatsapp.constants.js';

import type { WhatsAppGateway } from '../../domain/interfaces/whatsapp-gateway.interface.js';

@Injectable()
export class DisconnectSessionUseCase {
  constructor(
    @Inject(WHATSAPP_GATEWAY)
    private readonly whatsappGateway: WhatsAppGateway,

    private readonly prisma: PrismaService,
  ) {}

  async execute(sessionId: string): Promise<void> {
    const session = await this.prisma.whatsAppSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException(
        `Sessão WhatsApp "${sessionId}" não encontrada.`,
      );
    }

    await this.whatsappGateway.disconnectSession(sessionId);

    const updatedSession = await this.whatsappGateway.getSession(sessionId);

    if (!updatedSession) {
      return;
    }

    await this.prisma.whatsAppSession.update({
      where: { id: sessionId },
      data: {
        status: updatedSession.status,
        ...(updatedSession.phoneNumber !== undefined
          ? { phoneNumber: updatedSession.phoneNumber }
          : {}),
        ...(updatedSession.connectedAt
          ? { connectedAt: new Date(updatedSession.connectedAt) }
          : {}),
      },
    });
  }
}
