import { describe, expect, it, vi } from 'vitest';
import { CreateSessionUseCase } from './create-session.use-case';
import type { WhatsAppGateway } from '../../domain/interfaces/whatsapp-gateway.interface';
import type {
  WhatsAppCreateSession,
  WhatsAppSession,
} from '../../domain/types/whatsapp-gateway.types';
import type { PrismaService } from '../../../../database/prisma/prisma.service';

describe('CreateSessionUseCase', () => {
  const sessionInput: WhatsAppCreateSession = {
    name: 'socialstation-bot',
  };

  const createdSession: WhatsAppSession = {
    id: 'session-123',
    name: 'socialstation-bot',
    status: 'disconnected',
  };

  function createDependencies() {
    const gateway = {
      createSession: vi.fn().mockResolvedValue(createdSession),
    } as unknown as WhatsAppGateway;

    const prisma = {
      whatsAppSession: {
        create: vi.fn().mockResolvedValue({}),
      },
    } as unknown as PrismaService;

    return { gateway, prisma };
  }

  it('deve encaminhar os dados da sessão ao gateway', async () => {
    const { gateway, prisma } = createDependencies();
    const useCase = new CreateSessionUseCase(gateway, prisma);

    await useCase.execute(sessionInput);

    expect(gateway.createSession).toHaveBeenCalledTimes(1);
    expect(gateway.createSession).toHaveBeenCalledWith(sessionInput);
  });

  it('deve persistir a sessão retornada pelo gateway no Prisma', async () => {
    const { gateway, prisma } = createDependencies();
    const useCase = new CreateSessionUseCase(gateway, prisma);

    await useCase.execute(sessionInput);

    expect(prisma.whatsAppSession.create).toHaveBeenCalledTimes(1);
    expect(prisma.whatsAppSession.create).toHaveBeenCalledWith({
      data: {
        id: createdSession.id,
        name: createdSession.name,
        status: createdSession.status,
        phoneNumber: null,
        connectedAt: null,
      },
    });
  });

  it('deve persistir telefone e data de conexão quando fornecidos', async () => {
    const sessionWithConnection: WhatsAppSession = {
      ...createdSession,
      phoneNumber: '5511999999999',
      connectedAt: '2026-11-28T02:00:00.000Z',
    };

    const { gateway, prisma } = createDependencies();
    vi.mocked(gateway.createSession).mockResolvedValue(sessionWithConnection);

    const useCase = new CreateSessionUseCase(gateway, prisma);

    await useCase.execute(sessionInput);

    expect(prisma.whatsAppSession.create).toHaveBeenCalledWith({
      data: {
        id: sessionWithConnection.id,
        name: sessionWithConnection.name,
        status: sessionWithConnection.status,
        phoneNumber: sessionWithConnection.phoneNumber,
        connectedAt: new Date(sessionWithConnection.connectedAt),
      },
    });
  });

  it('deve retornar a sessão criada pelo gateway', async () => {
    const { gateway, prisma } = createDependencies();
    const useCase = new CreateSessionUseCase(gateway, prisma);

    const result = await useCase.execute(sessionInput);

    expect(result).toEqual(createdSession);
  });

  it('deve propagar erros do gateway sem tentar persistir', async () => {
    const gatewayError = new Error('Falha ao criar sessão no OpenWA');
    const { gateway, prisma } = createDependencies();
    vi.mocked(gateway.createSession).mockRejectedValue(gatewayError);

    const useCase = new CreateSessionUseCase(gateway, prisma);

    await expect(useCase.execute(sessionInput)).rejects.toBe(gatewayError);
    expect(prisma.whatsAppSession.create).not.toHaveBeenCalled();
  });

  it('deve propagar erros de persistência do Prisma', async () => {
    const databaseError = new Error('Falha ao persistir sessão');
    const { gateway, prisma } = createDependencies();
    vi.mocked(prisma.whatsAppSession.create).mockRejectedValue(databaseError);

    const useCase = new CreateSessionUseCase(gateway, prisma);

    await expect(useCase.execute(sessionInput)).rejects.toBe(databaseError);
    expect(gateway.createSession).toHaveBeenCalledTimes(1);
  });
});