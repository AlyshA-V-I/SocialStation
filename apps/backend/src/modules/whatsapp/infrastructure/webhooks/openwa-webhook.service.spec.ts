import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';

import { OpenWAClient } from '../clients/openwa.client.js';
import { ConfigService } from '@nestjs/config';

import { OpenWAWebhookService } from './openwa-webhook.service.js';

import { OPENWA_WEBHOOK_EVENTS } from '../../domain/types/whatsapp-webhook.types.js';

describe('OpenWAWebhookService', () => {
  const client = {
    request: vi.fn(),
  };

  const configValues: Record<string, string> = {
    WHATSAPP_WEBHOOK_PUBLIC_URL:
      'https://socialstation.example/whatsapp/webhooks/openwa',
    OPENWA_WEBHOOK_SECRET:
      'segredo-de-teste-com-mais-de-16-caracteres',
  };

  const configService = {
    get: vi.fn((key: string, defaultValue?: string) => {
      return configValues[key] ?? defaultValue;
    }),
  };

  let service: OpenWAWebhookService;

  beforeEach(() => {
    vi.clearAllMocks();

    configValues.WHATSAPP_WEBHOOK_PUBLIC_URL =
      'https://socialstation.example/whatsapp/webhooks/openwa';

    configValues.OPENWA_WEBHOOK_SECRET =
      'segredo-de-teste-com-mais-de-16-caracteres';

    service = new OpenWAWebhookService(
      client as unknown as OpenWAClient,
      configService as unknown as ConfigService,
    );
  });

  describe('create', () => {
    it('deve cadastrar webhook com URL, segredo, eventos e tentativas', async () => {
      const response = {
        id: 'webhook-123',
        active: true,
      };

      client.request.mockResolvedValue(response);

      const result = await service.create('session-123', {});

      expect(client.request).toHaveBeenCalledOnce();

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session-123/webhooks',
        {
          method: 'POST',
          body: JSON.stringify({
            url: configValues.WHATSAPP_WEBHOOK_PUBLIC_URL,
            events: [...OPENWA_WEBHOOK_EVENTS],
            secret: configValues.OPENWA_WEBHOOK_SECRET,
            retryCount: 3,
          }),
        },
      );

      expect(result).toEqual(response);
    });

    it('deve respeitar eventos e tentativas informados', async () => {
      client.request.mockResolvedValue({ id: 'webhook-123' });

      await service.create('session-123', {
        events: ['message.received'],
        retryCount: 5,
      });

      const body = JSON.parse(
        client.request.mock.calls[0][1].body,
      );

      expect(body.events).toEqual(['message.received']);
      expect(body.retryCount).toBe(5);
    });

    it('não deve chamar o OpenWA sem URL pública configurada', async () => {
      configValues.WHATSAPP_WEBHOOK_PUBLIC_URL = '';

      await expect(
        service.create('session-123', {}),
      ).rejects.toThrow(ServiceUnavailableException);

      expect(client.request).not.toHaveBeenCalled();
    });

    it('não deve chamar o OpenWA sem segredo válido', async () => {
      configValues.OPENWA_WEBHOOK_SECRET = 'curto';

      await expect(
        service.create('session-123', {}),
      ).rejects.toThrow(ServiceUnavailableException);

      expect(client.request).not.toHaveBeenCalled();
    });

    it('deve codificar o ID da sessão', async () => {
      client.request.mockResolvedValue({ id: 'webhook-123' });

      await service.create('session/123', {});

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session%2F123/webhooks',
        expect.any(Object),
      );
    });
  });

  describe('list', () => {
    it('deve listar os webhooks da sessão', async () => {
      const response = [{ id: 'webhook-123' }];

      client.request.mockResolvedValue(response);

      const result = await service.list('session-123');

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session-123/webhooks',
      );

      expect(result).toEqual(response);
    });
  });

  describe('get', () => {
    it('deve consultar um webhook específico', async () => {
      const response = { id: 'webhook-123' };

      client.request.mockResolvedValue(response);

      const result = await service.get(
        'session-123',
        'webhook-123',
      );

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session-123/webhooks/webhook-123',
      );

      expect(result).toEqual(response);
    });

    it('deve codificar os identificadores', async () => {
      client.request.mockResolvedValue({ id: 'webhook/123' });

      await service.get('session/123', 'webhook/123');

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session%2F123/webhooks/webhook%2F123',
      );
    });
  });

  describe('update', () => {
    it('deve atualizar somente os campos informados', async () => {
      client.request.mockResolvedValue({ id: 'webhook-123' });

      await service.update(
        'session-123',
        'webhook-123',
        {
          active: false,
          retryCount: 5,
        },
      );

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session-123/webhooks/webhook-123',
        {
          method: 'PUT',
          body: JSON.stringify({
            retryCount: 5,
            active: false,
          }),
        },
      );
    });

    it('deve rejeitar atualização vazia', async () => {
      await expect(
        service.update('session-123', 'webhook-123', {}),
      ).rejects.toThrow(BadRequestException);

      expect(client.request).not.toHaveBeenCalled();
    });

    it('deve permitir atualizar os eventos', async () => {
      client.request.mockResolvedValue({ id: 'webhook-123' });

      await service.update(
        'session-123',
        'webhook-123',
        {
          events: ['message.received'],
        },
      );

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session-123/webhooks/webhook-123',
        {
          method: 'PUT',
          body: JSON.stringify({
            events: ['message.received'],
          }),
        },
      );
    });
  });

  describe('test', () => {
    it('deve solicitar uma entrega de teste sem corpo', async () => {
      client.request.mockResolvedValue({
        success: true,
      });

      const result = await service.test(
        'session-123',
        'webhook-123',
      );

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session-123/webhooks/webhook-123/test',
        {
          method: 'POST',
        },
      );

      expect(result).toEqual({ success: true });
    });
  });

  describe('delete', () => {
    it('deve remover um webhook', async () => {
      client.request.mockResolvedValue(undefined);

      const result = await service.delete(
        'session-123',
        'webhook-123',
      );

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session-123/webhooks/webhook-123',
        {
          method: 'DELETE',
        },
      );

      expect(result).toEqual({
        success: true,
        sessionId: 'session-123',
        webhookId: 'webhook-123',
      });
    });
  });
});