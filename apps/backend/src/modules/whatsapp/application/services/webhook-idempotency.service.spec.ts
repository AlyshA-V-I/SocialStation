import { beforeEach, describe, expect, it, vi } from 'vitest';

import { WebhookIdempotencyService } from './webhook-idempotency.service.js';

import type { WebhookIdempotencyInterface } from '../../domain/interfaces/webhook-idempotency.interface.js';

describe('WebhookIdempotencyService', () => {
  let service: WebhookIdempotencyService;

  let store: {
    claim: ReturnType<typeof vi.fn>;
    markProcessed: ReturnType<typeof vi.fn>;
    release: ReturnType<typeof vi.fn>;
  };

  const event = {
    idempotencyKey: 'idempotency-test',
    deliveryId: 'delivery-test',
    sessionId: 'session-test',
    event: 'message.received',
    payload: {
      messageId: 'message-test',
      body: 'Mensagem de teste',
    },
  };

  beforeEach(() => {
    store = {
      claim: vi.fn(),
      markProcessed: vi.fn().mockResolvedValue(undefined),
      release: vi.fn().mockResolvedValue(undefined),
    };

    service = new WebhookIdempotencyService(
      store as unknown as WebhookIdempotencyInterface,
    );
  });

  it('deve processar um evento reservado com sucesso', async () => {
    store.claim.mockResolvedValue('claimed');

    const handler = vi.fn().mockResolvedValue(undefined);

    const result = await service.process(event, handler);

    expect(result).toBe(true);
    expect(store.claim).toHaveBeenCalledWith(event);
    expect(handler).toHaveBeenCalledOnce();
    expect(store.markProcessed).toHaveBeenCalledWith(event.idempotencyKey);
    expect(store.release).not.toHaveBeenCalled();
  });

  it('deve ignorar um evento que já está em processamento', async () => {
    store.claim.mockResolvedValue('already_processing');

    const handler = vi.fn().mockResolvedValue(undefined);

    const result = await service.process(event, handler);

    expect(result).toBe(false);
    expect(handler).not.toHaveBeenCalled();
    expect(store.markProcessed).not.toHaveBeenCalled();
  });

  it('deve ignorar um evento já processado', async () => {
    store.claim.mockResolvedValue('already_processed');

    const handler = vi.fn().mockResolvedValue(undefined);

    const result = await service.process(event, handler);

    expect(result).toBe(false);
    expect(handler).not.toHaveBeenCalled();
    expect(store.markProcessed).not.toHaveBeenCalled();
  });

  it('deve registrar a falha quando o processamento falhar', async () => {
    store.claim.mockResolvedValue('claimed');

    const processingError = new Error('Falha no processamento');

    const handler = vi.fn().mockRejectedValue(processingError);

    await expect(service.process(event, handler)).rejects.toThrow(
      'Falha no processamento',
    );

    expect(store.release).toHaveBeenCalledWith(event.idempotencyKey);
    expect(store.markProcessed).not.toHaveBeenCalled();
  });

  it('não deve liberar a reserva se a marcação como processado falhar', async () => {
    store.claim.mockResolvedValue('claimed');

    store.markProcessed.mockRejectedValue(
      new Error('Falha ao marcar como processado'),
    );

    const handler = vi.fn().mockResolvedValue(undefined);

    await expect(service.process(event, handler)).rejects.toThrow(
      'Falha ao marcar como processado',
    );

    expect(handler).toHaveBeenCalledOnce();
    expect(store.release).not.toHaveBeenCalled();
  });

  it('deve propagar falhas ao tentar reservar uma chave', async () => {
    store.claim.mockRejectedValue(new Error('Falha no armazenamento'));

    const handler = vi.fn().mockResolvedValue(undefined);

    await expect(service.process(event, handler)).rejects.toThrow(
      'Falha no armazenamento',
    );

    expect(handler).not.toHaveBeenCalled();
  });
});
