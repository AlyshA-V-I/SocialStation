import { describe, expect, it, vi } from 'vitest';

import { PrismaWebhookIdempotencyStore } from './prisma-webhook-idempotency.store.js';

import type { PrismaService } from '../../../../database/prisma/prisma.service.js';
import type { WebhookIdempotencyEvent } from '../../domain/interfaces/webhook-idempotency.interface.js';

describe('PrismaWebhookIdempotencyStore', () => {
  const event: WebhookIdempotencyEvent = {
    idempotencyKey: 'idempotency-test',
    deliveryId: 'delivery-test',
    sessionId: 'session-test',
    event: 'message.received',
    payload: {
      id: 'message-test',
      body: 'Mensagem de teste',
    },
  };

  function createStore() {
    const prisma = {
      whatsAppWebhookEvent: {
        create: vi.fn(),
        findUnique: vi.fn(),
        updateMany: vi.fn(),
      },
    };

    const store = new PrismaWebhookIdempotencyStore(
      prisma as unknown as PrismaService,
    );

    return {
      store,
      prisma,
    };
  }

  function createExistingEvent(
    overrides: Record<string, unknown> = {},
  ) {
    return {
      id: 'record-test',
      idempotencyKey: event.idempotencyKey,
      deliveryId: event.deliveryId,
      sessionId: event.sessionId,
      event: event.event,
      payload: event.payload,
      status: 'PROCESSING',
      receivedAt: new Date(),
      processingStartedAt: new Date(),
      processedAt: null,
      attempts: 1,
      lastError: null,
      ...overrides,
    };
  }

  it('deve criar um novo evento com status PROCESSING', async () => {
    const { store, prisma } = createStore();

    prisma.whatsAppWebhookEvent.create.mockResolvedValue({
      id: 'record-test',
    });

    const result = await store.claim(event);

    expect(result).toBe('claimed');

    expect(prisma.whatsAppWebhookEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        idempotencyKey: event.idempotencyKey,
        deliveryId: event.deliveryId,
        sessionId: event.sessionId,
        event: event.event,
        payload: event.payload,
        status: 'PROCESSING',
        attempts: 1,
        processingStartedAt: expect.any(Date),
      }),
    });

    expect(prisma.whatsAppWebhookEvent.findUnique).not.toHaveBeenCalled();
  });

  it('deve identificar um evento que já foi processado', async () => {
    const { store, prisma } = createStore();

    prisma.whatsAppWebhookEvent.create.mockRejectedValue({
      code: 'P2002',
    });

    prisma.whatsAppWebhookEvent.findUnique.mockResolvedValue(
      createExistingEvent({
        status: 'PROCESSED',
        processingStartedAt: null,
        processedAt: new Date(),
      }),
    );

    const result = await store.claim(event);

    expect(result).toBe('already_processed');

    expect(prisma.whatsAppWebhookEvent.updateMany).not.toHaveBeenCalled();
  });

  it('deve impedir a duplicação de um evento ainda em processamento', async () => {
    const { store, prisma } = createStore();

    prisma.whatsAppWebhookEvent.create.mockRejectedValue({
      code: 'P2002',
    });

    prisma.whatsAppWebhookEvent.findUnique.mockResolvedValue(
      createExistingEvent({
        status: 'PROCESSING',
        processingStartedAt: new Date(),
      }),
    );

    const result = await store.claim(event);

    expect(result).toBe('already_processing');

    expect(prisma.whatsAppWebhookEvent.updateMany).not.toHaveBeenCalled();
  });

  it('deve recuperar um evento PROCESSING abandonado', async () => {
    const { store, prisma } = createStore();

    const staleDate = new Date(Date.now() - 10 * 60 * 1000);

    prisma.whatsAppWebhookEvent.create.mockRejectedValue({
      code: 'P2002',
    });

    prisma.whatsAppWebhookEvent.findUnique.mockResolvedValue(
      createExistingEvent({
        status: 'PROCESSING',
        processingStartedAt: staleDate,
      }),
    );

    prisma.whatsAppWebhookEvent.updateMany.mockResolvedValue({
      count: 1,
    });

    const result = await store.claim(event);

    expect(result).toBe('claimed');

    expect(prisma.whatsAppWebhookEvent.updateMany).toHaveBeenCalledWith({
      where: {
        idempotencyKey: event.idempotencyKey,
        OR: [
          { status: 'FAILED' },
          {
            status: 'PROCESSING',
            OR: [
              { processingStartedAt: null },
              {
                processingStartedAt: {
                  lt: expect.any(Date),
                },
              },
            ],
          },
        ],
      },
      data: expect.objectContaining({
        status: 'PROCESSING',
        processingStartedAt: expect.any(Date),
        processedAt: null,
        attempts: { increment: 1 },
        lastError: null,
      }),
    });
  });

  it('deve recuperar um evento que anteriormente falhou', async () => {
    const { store, prisma } = createStore();

    prisma.whatsAppWebhookEvent.create.mockRejectedValue({
      code: 'P2002',
    });

    prisma.whatsAppWebhookEvent.findUnique.mockResolvedValue(
      createExistingEvent({
        status: 'FAILED',
        processingStartedAt: null,
        lastError: 'Falha anterior',
      }),
    );

    prisma.whatsAppWebhookEvent.updateMany.mockResolvedValue({
      count: 1,
    });

    const result = await store.claim(event);

    expect(result).toBe('claimed');

    expect(prisma.whatsAppWebhookEvent.updateMany).toHaveBeenCalled();
  });

  it('deve retornar already_processed quando outro processo concluir a recuperação', async () => {
    const { store, prisma } = createStore();

    prisma.whatsAppWebhookEvent.create.mockRejectedValue({
      code: 'P2002',
    });

    prisma.whatsAppWebhookEvent.findUnique
      .mockResolvedValueOnce(
        createExistingEvent({
          status: 'FAILED',
          processingStartedAt: null,
        }),
      )
      .mockResolvedValueOnce(
        createExistingEvent({
          status: 'PROCESSED',
          processingStartedAt: null,
          processedAt: new Date(),
        }),
      );

    prisma.whatsAppWebhookEvent.updateMany.mockResolvedValue({
      count: 0,
    });

    const result = await store.claim(event);

    expect(result).toBe('already_processed');

    expect(prisma.whatsAppWebhookEvent.findUnique).toHaveBeenCalledTimes(2);
  });

  it('deve marcar um evento como PROCESSED', async () => {
    const { store, prisma } = createStore();

    prisma.whatsAppWebhookEvent.updateMany.mockResolvedValue({
      count: 1,
    });

    await expect(
      store.markProcessed(event.idempotencyKey),
    ).resolves.toBeUndefined();

    expect(prisma.whatsAppWebhookEvent.updateMany).toHaveBeenCalledWith({
      where: {
        idempotencyKey: event.idempotencyKey,
        status: 'PROCESSING',
      },
      data: {
        status: 'PROCESSED',
        processedAt: expect.any(Date),
        processingStartedAt: null,
        lastError: null,
      },
    });
  });

  it('deve lançar erro quando não conseguir marcar como PROCESSED', async () => {
    const { store, prisma } = createStore();

    prisma.whatsAppWebhookEvent.updateMany.mockResolvedValue({
      count: 0,
    });

    await expect(
      store.markProcessed(event.idempotencyKey),
    ).rejects.toThrow(
      'Não foi possível marcar o webhook "idempotency-test" como processado.',
    );
  });

  it('deve marcar um evento com falha como FAILED', async () => {
    const { store, prisma } = createStore();

    prisma.whatsAppWebhookEvent.updateMany.mockResolvedValue({
      count: 1,
    });

    await expect(
      store.release(event.idempotencyKey),
    ).resolves.toBeUndefined();

    expect(prisma.whatsAppWebhookEvent.updateMany).toHaveBeenCalledWith({
      where: {
        idempotencyKey: event.idempotencyKey,
        status: 'PROCESSING',
      },
      data: {
        status: 'FAILED',
        processingStartedAt: null,
        lastError: 'Falha durante o processamento do webhook.',
      },
    });
  });

  it('deve lançar erro quando não conseguir registrar a falha', async () => {
    const { store, prisma } = createStore();

    prisma.whatsAppWebhookEvent.updateMany.mockResolvedValue({
      count: 0,
    });

    await expect(
      store.release(event.idempotencyKey),
    ).rejects.toThrow(
      'Não foi possível registrar a falha do webhook "idempotency-test".',
    );
  });

  it('deve propagar erros do banco que não sejam conflitos de unicidade', async () => {
    const { store, prisma } = createStore();

    prisma.whatsAppWebhookEvent.create.mockRejectedValue(
      new Error('Falha de conexão com o banco.'),
    );

    await expect(store.claim(event)).rejects.toThrow(
      'Falha de conexão com o banco.',
    );

    expect(prisma.whatsAppWebhookEvent.findUnique).not.toHaveBeenCalled();
  });
});