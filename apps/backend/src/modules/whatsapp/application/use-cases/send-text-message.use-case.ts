import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../../../database/prisma/prisma.service.js';

import { WHATSAPP_GATEWAY } from '../../whatsapp.constants.js';

import type { WhatsAppGateway } from '../../domain/interfaces/whatsapp-gateway.interface.js';

import type {
  WhatsAppSendResult,
  WhatsAppTextMessage,
} from '../../domain/types/whatsapp-gateway.types.js';

@Injectable()
export class SendTextMessageUseCase {
  constructor(
    @Inject(WHATSAPP_GATEWAY)
    private readonly whatsappGateway: WhatsAppGateway,

    private readonly prisma: PrismaService,
  ) {}

  async execute(message: WhatsAppTextMessage): Promise<WhatsAppSendResult> {
    const session = await this.prisma.whatsAppSession.findUnique({
      where: { id: message.sessionId },
    });

    if (!session) {
      throw new NotFoundException(
        `Sessão WhatsApp "${message.sessionId}" não encontrada.`,
      );
    }

    const remoteSession = await this.whatsappGateway.getSession(
      message.sessionId,
    );

    if (!remoteSession) {
      throw new NotFoundException(
        `Sessão WhatsApp "${message.sessionId}" não encontrada no OpenWA.`,
      );
    }

    if (remoteSession.status !== 'connected') {
      throw new ConflictException(
        `Não é possível enviar mensagens. A sessão WhatsApp "${message.sessionId}" está com status "${remoteSession.status}".`,
      );
    }

    return this.whatsappGateway.sendTextMessage(message);
  }
}
