import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConflictException, NotFoundException } from '@nestjs/common';

import { SendTextMessageUseCase } from './send-text-message.use-case.js';

import type { PrismaService } from '../../../../database/prisma/prisma.service.js';
import type { WhatsAppGateway } from '../../domain/interfaces/whatsapp-gateway.interface.js';
import type {
  WhatsAppSendResult,
  WhatsAppSession,
  WhatsAppTextMessage,
} from '../../domain/types/whatsapp-gateway.types.js';

describe('SendTextMessageUseCase', () => {
  let useCase: SendTextMessageUseCase;

  let gateway: {
    getSession: ReturnType<typeof vi.fn>;
    sendTextMessage: ReturnType<typeof vi.fn>;
  };

  let prisma: {
    whatsAppSession: {
      findUnique: ReturnType<typeof vi.fn>;
    };
  };

  const message: WhatsAppTextMessage = {
    sessionId: 'session-123',
    to: '5511999999999@c.us',
    text: 'Olá, tudo bem?',
  };

  const remoteSession: WhatsAppSession = {
    id: 'session-123',
    name: 'Principal',
    status: 'connected',
    phoneNumber: '5511999999999',
  };

  const sendResult: WhatsAppSendResult = {
    success: true,
    messageId: 'message-123',
    timestamp: '2026-11-27T12:00:00.000Z',
  };

  beforeEach(() => {
    gateway = {
      getSession: vi.fn().mockResolvedValue(remoteSession),
      sendTextMessage: vi.fn().mockResolvedValue(sendResult),
    };

    prisma = {
      whatsAppSession: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'session-123',
          name: 'Principal',
          status: 'connected',
        }),
      },
    };

    useCase = new SendTextMessageUseCase(
      gateway as unknown as WhatsAppGateway,
      prisma as unknown as PrismaService,
    );
  });

  it('deve consultar a sessão remota antes de enviar a mensagem', async () => {
    await useCase.execute(message);

    expect(gateway.getSession).toHaveBeenCalledWith('session-123');
    expect(gateway.getSession).toHaveBeenCalledTimes(1);
  });

  it('deve enviar a mensagem quando a sessão estiver conectada', async () => {
    const result = await useCase.execute(message);

    expect(gateway.sendTextMessage).toHaveBeenCalledWith(message);
    expect(gateway.sendTextMessage).toHaveBeenCalledTimes(1);
    expect(result).toEqual(sendResult);
  });

  it.each([
    'disconnected',
    'connecting',
    'qr_required',
    'action_required',
    'error',
  ] as const)(
    'deve bloquear o envio quando a sessão estiver com status %s',
    async (status) => {
      gateway.getSession.mockResolvedValue({
        ...remoteSession,
        status,
      });

      await expect(useCase.execute(message)).rejects.toThrow(ConflictException);

      expect(gateway.sendTextMessage).not.toHaveBeenCalled();
    },
  );

  it('deve lançar NotFoundException quando a sessão local não existir', async () => {
    prisma.whatsAppSession.findUnique.mockResolvedValue(null);

    await expect(useCase.execute(message)).rejects.toThrow(NotFoundException);

    expect(gateway.getSession).not.toHaveBeenCalled();
    expect(gateway.sendTextMessage).not.toHaveBeenCalled();
  });

  it('deve lançar NotFoundException quando a sessão não existir no OpenWA', async () => {
    gateway.getSession.mockResolvedValue(null);

    await expect(useCase.execute(message)).rejects.toThrow(NotFoundException);

    expect(gateway.sendTextMessage).not.toHaveBeenCalled();
  });

  it('deve propagar erros da consulta remota sem enviar a mensagem', async () => {
    gateway.getSession.mockRejectedValue(
      new Error('Falha de comunicação com OpenWA'),
    );

    await expect(useCase.execute(message)).rejects.toThrow(
      'Falha de comunicação com OpenWA',
    );

    expect(gateway.sendTextMessage).not.toHaveBeenCalled();
  });

  it('deve propagar erros ocorridos durante o envio', async () => {
    gateway.sendTextMessage.mockRejectedValue(
      new Error('Falha ao enviar mensagem'),
    );

    await expect(useCase.execute(message)).rejects.toThrow(
      'Falha ao enviar mensagem',
    );
  });
});
