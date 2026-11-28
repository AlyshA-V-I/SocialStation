import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';

import { ConnectSessionUseCase } from './connect-session.use-case.js';

import type { PrismaService } from '../../../../database/prisma/prisma.service.js';
import type { WhatsAppGateway } from '../../domain/interfaces/whatsapp-gateway.interface.js';
import type { WhatsAppSession } from '../../domain/types/whatsapp-gateway.types.js';

describe('ConnectSessionUseCase', () => {
  let useCase: ConnectSessionUseCase;

  let gateway: {
    connectSession: ReturnType<typeof vi.fn>;
    getSession: ReturnType<typeof vi.fn>;
  };

  let prisma: {
    whatsAppSession: {
      findUnique: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
    };
  };

  const localSession = {
    id: 'session-123',
    name: 'Principal',
    status: 'disconnected',
    phoneNumber: '5511999999999',
    connectedAt: null,
  };

  beforeEach(() => {
    gateway = {
      connectSession: vi.fn().mockResolvedValue(undefined),
      getSession: vi.fn().mockResolvedValue(null),
    };

    prisma = {
      whatsAppSession: {
        findUnique: vi.fn().mockResolvedValue(localSession),
        update: vi.fn().mockResolvedValue({}),
      },
    };

    useCase = new ConnectSessionUseCase(
      gateway as unknown as WhatsAppGateway,
      prisma as unknown as PrismaService,
    );
  });

  it('deve solicitar a conexão da sessão ao gateway', async () => {
    await useCase.execute('session-123');

    expect(gateway.connectSession).toHaveBeenCalledWith('session-123');
    expect(gateway.connectSession).toHaveBeenCalledTimes(1);
  });

  it('deve consultar o estado remoto após solicitar a conexão', async () => {
    await useCase.execute('session-123');

    expect(gateway.getSession).toHaveBeenCalledWith('session-123');
  });

  it('deve atualizar o banco com os dados retornados pelo gateway', async () => {
    const updatedSession: WhatsAppSession = {
      id: 'session-123',
      name: 'Principal',
      status: 'connected',
      phoneNumber: '5511888888888',
      connectedAt: '2026-11-27T12:00:00.000Z',
    };

    gateway.getSession.mockResolvedValue(updatedSession);

    await useCase.execute('session-123');

    expect(prisma.whatsAppSession.update).toHaveBeenCalledWith({
      where: {
        id: 'session-123',
      },
      data: {
        status: 'connected',
        phoneNumber: '5511888888888',
        connectedAt: new Date('2026-11-27T12:00:00.000Z'),
      },
    });
  });

  it('deve preservar telefone e data quando não forem enviados pelo gateway', async () => {
    gateway.getSession.mockResolvedValue({
      id: 'session-123',
      name: 'Principal',
      status: 'connecting',
    });

    await useCase.execute('session-123');

    expect(prisma.whatsAppSession.update).toHaveBeenCalledWith({
      where: {
        id: 'session-123',
      },
      data: {
        status: 'connecting',
      },
    });
  });

  it('não deve atualizar o banco quando o gateway retornar null', async () => {
    gateway.getSession.mockResolvedValue(null);

    await useCase.execute('session-123');

    expect(prisma.whatsAppSession.update).not.toHaveBeenCalled();
  });

  it('deve propagar erro quando a sessão local não existir', async () => {
    prisma.whatsAppSession.findUnique.mockResolvedValue(null);

    await expect(useCase.execute('session-123')).rejects.toThrow(
      NotFoundException,
    );

    expect(gateway.connectSession).not.toHaveBeenCalled();
    expect(gateway.getSession).not.toHaveBeenCalled();
  });

  it('deve propagar erro da consulta remota sem atualizar o banco', async () => {
    gateway.getSession.mockRejectedValue(
      new Error('Falha de comunicação com OpenWA'),
    );

    await expect(useCase.execute('session-123')).rejects.toThrow(
      'Falha de comunicação com OpenWA',
    );

    expect(prisma.whatsAppSession.update).not.toHaveBeenCalled();
  });

  it('deve propagar erro da operação remota sem consultar ou atualizar o banco', async () => {
    gateway.connectSession.mockRejectedValue(
      new Error('Não foi possível conectar a sessão'),
    );

    await expect(useCase.execute('session-123')).rejects.toThrow(
      'Não foi possível conectar a sessão',
    );

    expect(gateway.getSession).not.toHaveBeenCalled();
    expect(prisma.whatsAppSession.update).not.toHaveBeenCalled();
  });
});
