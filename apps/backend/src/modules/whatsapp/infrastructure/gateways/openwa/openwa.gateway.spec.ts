import { beforeEach, describe, expect, it, vi } from 'vitest';

import { OpenWAGateway } from './openwa.gateway.js';
import { OpenWAClient, OpenWAHttpError } from '../../clients/openwa.client.js';

describe('OpenWAGateway', () => {
  let gateway: OpenWAGateway;

  const client = {
    request: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    gateway = new OpenWAGateway(client as unknown as OpenWAClient);
  });

  describe('createSession', () => {
    it('deve criar uma sessão corretamente', async () => {
      client.request.mockResolvedValue({
        id: 'session-123',
        name: 'Atendimento Principal',
        status: 'ready',
        phone: '5511999999999',
        connectedAt: '2026-11-27T12:00:00.000Z',
      });

      const result = await gateway.createSession({
        name: 'Atendimento Principal',
      });

      expect(client.request).toHaveBeenCalledWith('/sessions', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Atendimento Principal',
        }),
      });

      expect(result).toEqual({
        id: 'session-123',
        name: 'Atendimento Principal',
        status: 'connected',
        phoneNumber: '5511999999999',
        connectedAt: '2026-11-27T12:00:00.000Z',
      });
    });

    it('deve aceitar phoneNumber como alternativa a phone', async () => {
      client.request.mockResolvedValue({
        id: 'session-123',
        name: 'Principal',
        status: 'ready',
        phoneNumber: '5511888888888',
      });

      const result = await gateway.createSession({
        name: 'Principal',
      });

      expect(result.phoneNumber).toBe('5511888888888');
    });
  });

  describe('getSessions', () => {
    it('deve listar as sessões corretamente', async () => {
      client.request.mockResolvedValue({
        data: [
          {
            id: 'session-1',
            name: 'Principal',
            status: 'ready',
          },
          {
            id: 'session-2',
            name: 'Secundária',
            status: 'disconnected',
          },
        ],
      });

      const result = await gateway.getSessions();

      expect(result).toHaveLength(2);
      expect(result[0].status).toBe('connected');
      expect(result[1].status).toBe('disconnected');
    });

    it('deve aceitar uma resposta diretamente em formato de array', async () => {
      client.request.mockResolvedValue([
        {
          id: 'session-1',
          name: 'Principal',
          status: 'ready',
        },
      ]);

      const result = await gateway.getSessions();

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('session-1');
    });
  });

  describe('getSession', () => {
    it('deve buscar uma sessão pelo ID', async () => {
      client.request.mockResolvedValue({
        id: 'session-123',
        name: 'Principal',
        status: 'ready',
      });

      const result = await gateway.getSession('session-123');

      expect(client.request).toHaveBeenCalledWith('/sessions/session-123');

      expect(result?.id).toBe('session-123');
      expect(result?.status).toBe('connected');
    });

    it('deve retornar null quando receber HTTP 404 real', async () => {
      client.request.mockRejectedValue(
        new OpenWAHttpError(404, 'Não encontrado'),
      );

      const result = await gateway.getSession('inexistente');

      expect(result).toBeNull();
    });

    it('deve propagar erros genéricos mesmo quando a mensagem contém 404', async () => {
      client.request.mockRejectedValue(
        new Error('Erro OpenWA (404): Não encontrado'),
      );

      await expect(
        gateway.getSession('session-123'),
      ).rejects.toThrow('Erro OpenWA (404)');
    });

    it('deve propagar erros HTTP diferentes de 404', async () => {
      client.request.mockRejectedValue(
        new OpenWAHttpError(500, 'Erro interno'),
      );

      await expect(
        gateway.getSession('session-123'),
      ).rejects.toThrow('Erro OpenWA (500)');
    });

    it.each([
      ['created', 'disconnected'],
      ['initializing', 'connecting'],
      ['authenticating', 'connecting'],
      ['qr_ready', 'qr_required'],
      ['action_required', 'action_required'],
      ['failed', 'error'],
      ['ready', 'connected'],
      ['disconnected', 'disconnected'],
      ['unknown_status', 'error'],
    ] as const)(
      'deve mapear o estado %s para %s',
      async (openwaStatus, expectedStatus) => {
        client.request.mockResolvedValue({
          id: 'session-123',
          name: 'Principal',
          status: openwaStatus,
        });

        const result = await gateway.getSession('session-123');

        expect(result?.status).toBe(expectedStatus);
      },
    );

    it('deve codificar o ID da sessão na URL', async () => {
      client.request.mockResolvedValue({
        id: 'session/123',
        name: 'Principal',
        status: 'ready',
      });

      await gateway.getSession('session/123');

      expect(client.request).toHaveBeenCalledWith('/sessions/session%2F123');
    });
  });

  describe('connectSession', () => {
    it('deve solicitar a conexão da sessão', async () => {
      client.request.mockResolvedValue(undefined);

      await gateway.connectSession('session-123');

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session-123/start',
        {
          method: 'POST',
        },
      );
    });
  });

  describe('disconnectSession', () => {
    it('deve solicitar a desconexão da sessão', async () => {
      client.request.mockResolvedValue(undefined);

      await gateway.disconnectSession('session-123');

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session-123/stop',
        {
          method: 'POST',
        },
      );
    });
  });

  describe('sendTextMessage', () => {
    it('deve enviar uma mensagem de texto corretamente', async () => {
      client.request.mockResolvedValue({
        messageId: 'message-123',
        timestamp: 1795780800,
      });

      const result = await gateway.sendTextMessage({
        sessionId: 'session-123',
        to: '5511999999999',
        text: 'Olá! Como podemos ajudar?',
      });

      expect(client.request).toHaveBeenCalledWith(
        '/sessions/session-123/messages/send-text',
        {
          method: 'POST',
          body: JSON.stringify({
            chatId: '5511999999999@c.us',
            text: 'Olá! Como podemos ajudar?',
          }),
        },
      );

      expect(result).toEqual({
        success: true,
        messageId: 'message-123',
        timestamp: new Date(1795780800 * 1000).toISOString(),
      });
    });

    it('deve rejeitar resposta sem messageId', async () => {
      client.request.mockResolvedValue({
        timestamp: 1795780800,
      });

      await expect(
        gateway.sendTextMessage({
          sessionId: 'session-123',
          to: '5511999999999',
          text: 'Olá!',
        }),
      ).rejects.toThrow('identificador da mensagem ausente');
    });

    it('deve rejeitar messageId vazio', async () => {
      client.request.mockResolvedValue({
        messageId: '   ',
        timestamp: 1795780800,
      });

      await expect(
        gateway.sendTextMessage({
          sessionId: 'session-123',
          to: '5511999999999',
          text: 'Olá!',
        }),
      ).rejects.toThrow('identificador da mensagem ausente');
    });

    it('deve rejeitar resposta sem timestamp', async () => {
      client.request.mockResolvedValue({
        messageId: 'message-123',
      });

      await expect(
        gateway.sendTextMessage({
          sessionId: 'session-123',
          to: '5511999999999',
          text: 'Olá!',
        }),
      ).rejects.toThrow('timestamp ausente ou inválido');
    });

    it('deve rejeitar timestamp inválido', async () => {
      client.request.mockResolvedValue({
        messageId: 'message-123',
        timestamp: 'data-inválida',
      });

      await expect(
        gateway.sendTextMessage({
          sessionId: 'session-123',
          to: '5511999999999',
          text: 'Olá!',
        }),
      ).rejects.toThrow('timestamp ausente ou inválido');
    });

    it('deve aceitar timestamp numérico zero como Unix epoch', async () => {
      client.request.mockResolvedValue({
        messageId: 'message-123',
        timestamp: 0,
      });

      const result = await gateway.sendTextMessage({
        sessionId: 'session-123',
        to: '5511999999999',
        text: 'Olá!',
      });

      expect(result.timestamp).toBe('1970-01-01T00:00:00.000Z');
    });

    it('deve aceitar timestamp válido em formato de data', async () => {
      client.request.mockResolvedValue({
        messageId: 'message-123',
        timestamp: '2026-11-27T12:00:00.000Z',
      });

      const result = await gateway.sendTextMessage({
        sessionId: 'session-123',
        to: '5511999999999',
        text: 'Olá!',
      });

      expect(result.timestamp).toBe('2026-11-27T12:00:00.000Z');
    });
  });
});
