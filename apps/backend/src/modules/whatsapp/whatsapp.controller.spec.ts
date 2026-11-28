import { describe, expect, it, vi } from 'vitest';

import { WhatsAppController } from './whatsapp.controller.js';

import { WhatsAppSessionService } from './application/services/whatsapp-session.service.js';
import { OpenWAWebhookService } from './infrastructure/webhooks/openwa-webhook.service.js';

describe('WhatsAppController', () => {
  const sessionService = {
    getSessions: vi.fn(),
    createSession: vi.fn(),
    connectSession: vi.fn(),
    disconnectSession: vi.fn(),
    sendTextMessage: vi.fn(),
  };

  const webhookService = {
    create: vi.fn(),
    list: vi.fn(),
    get: vi.fn(),
    update: vi.fn(),
    test: vi.fn(),
    delete: vi.fn(),
  };

  function createController() {
    return new WhatsAppController(
      sessionService as unknown as WhatsAppSessionService,
      webhookService as unknown as OpenWAWebhookService,
    );
  }

  it('deve encaminhar o cadastro de webhook', async () => {
    const controller = createController();
    const dto = { events: ['message.received'] };

    webhookService.create.mockResolvedValue({ id: 'webhook-1' });

    const result = await controller.createWebhook(
      'session-1',
      dto,
    );

    expect(webhookService.create).toHaveBeenCalledWith(
      'session-1',
      dto,
    );

    expect(result).toEqual({ id: 'webhook-1' });
  });

  it('deve encaminhar a listagem de webhooks', async () => {
    const controller = createController();

    webhookService.list.mockResolvedValue([]);

    await controller.listWebhooks('session-1');

    expect(webhookService.list).toHaveBeenCalledWith('session-1');
  });

  it('deve encaminhar a consulta de webhook', async () => {
    const controller = createController();

    webhookService.get.mockResolvedValue({ id: 'webhook-1' });

    await controller.getWebhook('session-1', 'webhook-1');

    expect(webhookService.get).toHaveBeenCalledWith(
      'session-1',
      'webhook-1',
    );
  });

  it('deve encaminhar a atualização parcial', async () => {
    const controller = createController();
    const dto = { active: false };

    webhookService.update.mockResolvedValue({ active: false });

    await controller.updateWebhook(
      'session-1',
      'webhook-1',
      dto,
    );

    expect(webhookService.update).toHaveBeenCalledWith(
      'session-1',
      'webhook-1',
      dto,
    );
  });

  it('deve encaminhar o teste de entrega', async () => {
    const controller = createController();

    webhookService.test.mockResolvedValue({ success: true });

    await controller.testWebhook('session-1', 'webhook-1');

    expect(webhookService.test).toHaveBeenCalledWith(
      'session-1',
      'webhook-1',
    );
  });

  it('deve encaminhar a remoção', async () => {
    const controller = createController();

    webhookService.delete.mockResolvedValue({ success: true });

    await controller.deleteWebhook('session-1', 'webhook-1');

    expect(webhookService.delete).toHaveBeenCalledWith(
      'session-1',
      'webhook-1',
    );
  });
});