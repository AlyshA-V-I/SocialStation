import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GetSessionsUseCase } from './get-sessions.use-case.js';

import type { PrismaService } from '../../../../database/prisma/prisma.service.js';
import type { WhatsAppGateway } from '../../domain/interfaces/whatsapp-gateway.interface.js';
import type { WhatsAppSession } from '../../domain/types/whatsapp-gateway.types.js';

describe('GetSessionsUseCase', () => {
  let useCase: GetSessionsUseCase;
  let gateway: {
    getSessions: ReturnType<typeof vi.fn>;
  };
  let prisma: {
    whatsAppSession: {
      upsert: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(() => {
    gateway = {
      getSessions: vi.fn().mockResolvedValue([]),
    };

    prisma = {
      whatsAppSession: {
        upsert: vi.fn().mockResolvedValue({}),
      },
    };

    useCase = new GetSessionsUseCase(
      gateway as unknown as WhatsAppGateway,
      prisma as unknown as PrismaService,
    );
  });

  it('deve retornar as sessões recebidas do gateway', async () => {
    const sessions: WhatsAppSession[] = [
      {
        id: 'session-123',
        name: 'Principal',
        status: 'connected',
        phoneNumber: '5511999999999',
      },
    ];

    gateway.getSessions.mockResolvedValue(sessions);

    const result = await useCase.execute();

    expect(result).toEqual(sessions);
    expect(prisma.whatsAppSession.upsert).toHaveBeenCalledTimes(1);
  });

  it('deve criar sessões sem telefone e data de conexão como null', async () => {
    gateway.getSessions.mockResolvedValue([
      {
        id: 'session-123',
        name: 'Principal',
        status: 'disconnected',
      },
    ]);

    await useCase.execute();

    expect(prisma.whatsAppSession.upsert).toHaveBeenCalledWith({
      where: {
        id: 'session-123',
      },
      create: {
        id: 'session-123',
        name: 'Principal',
        status: 'disconnected',
        phoneNumber: null,
        connectedAt: null,
      },
      update: {
        name: 'Principal',
        status: 'disconnected',
      },
    });
  });

  it('deve preservar telefone e data quando não forem enviados pelo gateway', async () => {
    gateway.getSessions.mockResolvedValue([
      {
        id: 'session-123',
        name: 'Principal',
        status: 'connected',
      },
    ]);

    await useCase.execute();

    const upsertCall = prisma.whatsAppSession.upsert.mock.calls[0][0];

    expect(upsertCall.update).toEqual({
      name: 'Principal',
      status: 'connected',
    });

    expect(upsertCall.update).not.toHaveProperty('phoneNumber');
    expect(upsertCall.update).not.toHaveProperty('connectedAt');
  });

  it('deve atualizar telefone e data quando forem enviados pelo gateway', async () => {
    gateway.getSessions.mockResolvedValue([
      {
        id: 'session-123',
        name: 'Principal',
        status: 'connected',
        phoneNumber: '5511888888888',
        connectedAt: '2026-11-27T12:00:00.000Z',
      },
    ]);

    await useCase.execute();

    const upsertCall = prisma.whatsAppSession.upsert.mock.calls[0][0];

    expect(upsertCall.update).toEqual({
      name: 'Principal',
      status: 'connected',
      phoneNumber: '5511888888888',
      connectedAt: new Date('2026-11-27T12:00:00.000Z'),
    });
  });

  it('deve propagar erros retornados pelo gateway', async () => {
    gateway.getSessions.mockRejectedValue(
      new Error('Falha de comunicação com OpenWA'),
    );

    await expect(useCase.execute()).rejects.toThrow(
      'Falha de comunicação com OpenWA',
    );

    expect(prisma.whatsAppSession.upsert).not.toHaveBeenCalled();
  });
});