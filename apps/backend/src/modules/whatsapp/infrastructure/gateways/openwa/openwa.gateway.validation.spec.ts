import { beforeEach, describe, expect, it, vi } from 'vitest';

import { OpenWAGateway } from './openwa.gateway.js';
import { OpenWAClient } from '../../clients/openwa.client.js';

describe('OpenWAGateway — validação de respostas', () => {
  let gateway: OpenWAGateway;

  const client = {
    request: vi.fn(),
  };

  const validSession = {
    id: 'session-123',
    name: 'Principal',
    status: 'ready',
  };

  beforeEach(() => {
    vi.clearAllMocks();

    gateway = new OpenWAGateway(client as unknown as OpenWAClient);
  });

  describe('createSession', () => {
    it('deve rejeitar resposta nula', async () => {
      client.request.mockResolvedValue(null);

      await expect(
        gateway.createSession({ name: 'Principal' }),
      ).rejects.toThrow(
        'sessão deve ser um objeto',
      );
    });

    it('deve rejeitar sessão sem identificador', async () => {
      client.request.mockResolvedValue({
        name: 'Principal',
        status: 'ready',
      });

      await expect(
        gateway.createSession({ name: 'Principal' }),
      ).rejects.toThrow(
        'identificador da sessão ausente ou inválido',
      );
    });

    it('deve rejeitar identificador vazio', async () => {
      client.request.mockResolvedValue({
        ...validSession,
        id: '   ',
      });

      await expect(
        gateway.createSession({ name: 'Principal' }),
      ).rejects.toThrow(
        'identificador da sessão ausente ou inválido',
      );
    });

    it('deve rejeitar sessão sem nome', async () => {
      client.request.mockResolvedValue({
        id: 'session-123',
        status: 'ready',
      });

      await expect(
        gateway.createSession({ name: 'Principal' }),
      ).rejects.toThrow(
        'nome da sessão ausente ou inválido',
      );
    });

    it('deve rejeitar nome vazio', async () => {
      client.request.mockResolvedValue({
        ...validSession,
        name: '   ',
      });

      await expect(
        gateway.createSession({ name: 'Principal' }),
      ).rejects.toThrow(
        'nome da sessão ausente ou inválido',
      );
    });

    it('deve rejeitar sessão sem estado', async () => {
      client.request.mockResolvedValue({
        id: 'session-123',
        name: 'Principal',
      });

      await expect(
        gateway.createSession({ name: 'Principal' }),
      ).rejects.toThrow(
        'estado da sessão ausente ou inválido',
      );
    });

    it('deve rejeitar estado que não seja texto', async () => {
      client.request.mockResolvedValue({
        ...validSession,
        status: 123,
      });

      await expect(
        gateway.createSession({ name: 'Principal' }),
      ).rejects.toThrow(
        'estado da sessão ausente ou inválido',
      );
    });

    it('deve rejeitar telefone com tipo incorreto', async () => {
      client.request.mockResolvedValue({
        ...validSession,
        phone: 5511999999999,
      });

      await expect(
        gateway.createSession({ name: 'Principal' }),
      ).rejects.toThrow(
        'campo phone deve ser texto',
      );
    });

    it('deve rejeitar connectedAt com tipo incorreto', async () => {
      client.request.mockResolvedValue({
        ...validSession,
        connectedAt: 123,
      });

      await expect(
        gateway.createSession({ name: 'Principal' }),
      ).rejects.toThrow(
        'campo connectedAt deve ser texto',
      );
    });

    it('deve aceitar campos opcionais nulos', async () => {
      client.request.mockResolvedValue({
        ...validSession,
        phone: null,
        phoneNumber: null,
        connectedAt: null,
      });

      const result = await gateway.createSession({
        name: 'Principal',
      });

      expect(result).toEqual({
        id: 'session-123',
        name: 'Principal',
        status: 'connected',
        phoneNumber: undefined,
        connectedAt: undefined,
      });
    });
  });

  describe('getSessions', () => {
    it('deve rejeitar objeto sem propriedade data', async () => {
      client.request.mockResolvedValue({});

      await expect(
        gateway.getSessions(),
      ).rejects.toThrow(
        'lista de sessões ausente ou inválida',
      );
    });

    it('deve rejeitar data nulo', async () => {
      client.request.mockResolvedValue({
        data: null,
      });

      await expect(
        gateway.getSessions(),
      ).rejects.toThrow(
        'lista de sessões ausente ou inválida',
      );
    });

    it('deve rejeitar data que não seja array', async () => {
      client.request.mockResolvedValue({
        data: {},
      });

      await expect(
        gateway.getSessions(),
      ).rejects.toThrow(
        'lista de sessões ausente ou inválida',
      );
    });

    it('deve rejeitar elemento nulo na lista', async () => {
      client.request.mockResolvedValue({
        data: [null],
      });

      await expect(
        gateway.getSessions(),
      ).rejects.toThrow(
        'sessão deve ser um objeto',
      );
    });

    it('deve rejeitar elemento sem estado na lista', async () => {
      client.request.mockResolvedValue({
        data: [
          {
            id: 'session-123',
            name: 'Principal',
          },
        ],
      });

      await expect(
        gateway.getSessions(),
      ).rejects.toThrow(
        'estado da sessão ausente ou inválido',
      );
    });

    it('deve rejeitar resposta que não seja objeto nem array', async () => {
      client.request.mockResolvedValue('resposta inesperada');

      await expect(
        gateway.getSessions(),
      ).rejects.toThrow(
        'lista de sessões ausente ou inválida',
      );
    });
  });

  describe('getSession', () => {
    it('deve rejeitar resposta nula', async () => {
      client.request.mockResolvedValue(null);

      await expect(
        gateway.getSession('session-123'),
      ).rejects.toThrow(
        'sessão deve ser um objeto',
      );
    });

    it('deve rejeitar resposta com estado de tipo incorreto', async () => {
      client.request.mockResolvedValue({
        ...validSession,
        status: [],
      });

      await expect(
        gateway.getSession('session-123'),
      ).rejects.toThrow(
        'estado da sessão ausente ou inválido',
      );
    });
  });

  describe('sendTextMessage', () => {
    const message = {
      sessionId: 'session-123',
      to: '5511999999999',
      text: 'Olá!',
    };

    it('deve rejeitar resposta nula', async () => {
      client.request.mockResolvedValue(null);

      await expect(
        gateway.sendTextMessage(message),
      ).rejects.toThrow(
        'identificador da mensagem ausente',
      );
    });

    it('deve rejeitar resposta em formato de array', async () => {
      client.request.mockResolvedValue([]);

      await expect(
        gateway.sendTextMessage(message),
      ).rejects.toThrow(
        'identificador da mensagem ausente',
      );
    });

    it('deve rejeitar timestamp numérico infinito', async () => {
      client.request.mockResolvedValue({
        messageId: 'message-123',
        timestamp: Infinity,
      });

      await expect(
        gateway.sendTextMessage(message),
      ).rejects.toThrow(
        'timestamp ausente ou inválido',
      );
    });

    it('deve normalizar espaços do identificador da mensagem', async () => {
      client.request.mockResolvedValue({
        messageId: '  message-123  ',
        timestamp: 1795780800,
      });

      const result = await gateway.sendTextMessage(message);

      expect(result.messageId).toBe('message-123');
    });
  });
});