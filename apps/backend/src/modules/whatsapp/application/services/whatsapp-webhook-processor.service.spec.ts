import { describe, expect, it, vi, beforeEach } from 'vitest';

import { WhatsAppWebhookProcessor } from './whatsapp-webhook-processor.service.js';

import type { PrismaService } from '../../../../database/prisma/prisma.service.js';
import type { WhatsAppGateway } from '../../domain/interfaces/whatsapp-gateway.interface.js';
import type { WebhookIdempotencyEvent } from '../../domain/interfaces/webhook-idempotency.interface.js';

describe('WhatsAppWebhookProcessor', () => {
  const getSession = vi.fn();
  const upsert = vi.fn();

  let processor: WhatsAppWebhookProcessor;

  const event: WebhookIdempotencyEvent = {
    idempotencyKey: 'key-1',
    deliveryId: 'delivery-1',
    sessionId: 'session-1',
    event: 'session.status',
    payload: {},
  };

  beforeEach(() => {
    vi.clearAllMocks();

    processor = new WhatsAppWebhookProcessor(
      { getSession } as unknown as WhatsAppGateway,
      {
        whatsAppSession: { upsert },
      } as unknown as PrismaService,
    );
  });

  it('deve consultar o OpenWA e cadastrar uma sessão ainda inexistente localmente', async () => {
    getSession.mockResolvedValue({
      id: 'session-1',
      name: 'Principal',
      status: 'connected',
      phoneNumber: '5511999999999',
      connectedAt: '2026-11-27T12:00:00.000Z',
    });

    upsert.mockResolvedValue({});

    await processor.process(event);

    expect(getSession).toHaveBeenCalledOnce();
    expect(getSession).toHaveBeenCalledWith('session-1');

    expect(upsert).toHaveBeenCalledWith({
      where: { id: 'session-1' },
      create: {
        id: 'session-1',
        name: 'Principal',
        status: 'connected',
        phoneNumber: '5511999999999',
        connectedAt: new Date('2026-11-27T12:00:00.000Z'),
      },
      update: {
        name: 'Principal',
        status: 'connected',
        phoneNumber: '5511999999999',
        connectedAt: new Date('2026-11-27T12:00:00.000Z'),
      },
    });
  });

  it('deve atualizar somente os campos recebidos e preservar dados opcionais ausentes', async () => {
    getSession.mockResolvedValue({
      id: 'session-1',
      name: 'Principal',
      status: 'qr_required',
    });

    upsert.mockResolvedValue({});

    await processor.process(event);

    expect(upsert).toHaveBeenCalledWith({
      where: { id: 'session-1' },
      create: {
        id: 'session-1',
        name: 'Principal',
        status: 'qr_required',
        phoneNumber: null,
        connectedAt: null,
      },
      update: {
        name: 'Principal',
        status: 'qr_required',
      },
    });
  });

  it('não deve alterar o banco quando a sessão não existe mais no OpenWA', async () => {
    getSession.mockResolvedValue(null);

    await processor.process(event);

    expect(getSession).toHaveBeenCalledWith('session-1');
    expect(upsert).not.toHaveBeenCalled();
  });

  it('deve preservar o payload de eventos que não sejam de sessão sem consultar o gateway', async () => {
    await processor.process({
      ...event,
      event: 'message.received',
      payload: {
        id: 'message-1',
        body: 'Mensagem recebida',
      },
    });

    expect(getSession).not.toHaveBeenCalled();
    expect(upsert).not.toHaveBeenCalled();
  });

  it('deve propagar falhas do OpenWA para permitir nova tentativa', async () => {
    getSession.mockRejectedValue(new Error('OpenWA indisponível'));

    await expect(processor.process(event)).rejects.toThrow(
      'OpenWA indisponível',
    );

    expect(upsert).not.toHaveBeenCalled();
  });

  it('deve propagar falhas de persistência', async () => {
    getSession.mockResolvedValue({
      id: 'session-1',
      name: 'Principal',
      status: 'connected',
    });

    upsert.mockRejectedValue(new Error('Falha no banco'));

    await expect(processor.process(event)).rejects.toThrow(
      'Falha no banco',
    );

    expect(upsert).toHaveBeenCalledOnce();
  });
});