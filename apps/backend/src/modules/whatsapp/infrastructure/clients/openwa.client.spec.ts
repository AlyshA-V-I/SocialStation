import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

import { OpenWAClient, OpenWAHttpError } from './openwa.client.js';
import { ConfigService } from '@nestjs/config';

describe('OpenWAClient', () => {
  let client: OpenWAClient;

  const fetchMock = vi.fn();

  const configService = {
    get: vi.fn((key: string, defaultValue?: string) => {
      const values: Record<string, string> = {
        OPENWA_BASE_URL: 'http://localhost:2785/api',
        OPENWA_API_KEY: 'test-api-key',
      };

      return values[key] ?? defaultValue;
    }),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    vi.stubGlobal('fetch', fetchMock);

    client = new OpenWAClient(configService as unknown as ConfigService);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe('request', () => {
    it('deve realizar uma requisição GET corretamente', async () => {
      fetchMock.mockResolvedValue(
        new Response(
          JSON.stringify({
            status: 'online',
          }),
          {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
            },
          },
        ),
      );

      const result = await client.request<{ status: string }>('/sessions');

      expect(result).toEqual({
        status: 'online',
      });

      expect(fetchMock).toHaveBeenCalledWith(
        'http://localhost:2785/api/sessions',
        expect.objectContaining({
          headers: expect.any(Headers),
        }),
      );
    });

    it('deve enviar a API Key corretamente', async () => {
      fetchMock.mockResolvedValue(
        new Response('{}', {
          status: 200,
        }),
      );

      await client.request('/sessions');

      const requestOptions = fetchMock.mock.calls[0][1] as RequestInit;

      const headers = new Headers(requestOptions.headers);

      expect(headers.get('X-API-Key')).toBe('test-api-key');
      expect(headers.get('Content-Type')).toBe('application/json');
    });

    it('deve normalizar endpoints sem barra inicial', async () => {
      fetchMock.mockResolvedValue(
        new Response('{}', {
          status: 200,
        }),
      );

      await client.request('sessions');

      expect(fetchMock).toHaveBeenCalledWith(
        'http://localhost:2785/api/sessions',
        expect.any(Object),
      );
    });

    it('deve retornar undefined em respostas HTTP 204', async () => {
      fetchMock.mockResolvedValue(
        new Response(null, {
          status: 204,
        }),
      );

      const result = await client.request<void>('/sessions');

      expect(result).toBeUndefined();
    });

    it('deve retornar undefined em respostas vazias', async () => {
      fetchMock.mockResolvedValue(
        new Response('', {
          status: 200,
        }),
      );

      const result = await client.request<void>('/sessions');

      expect(result).toBeUndefined();
    });

    it('deve preservar o status HTTP original do OpenWA', async () => {
      fetchMock.mockResolvedValue(
        new Response('Sessão já existe', {
          status: 409,
          statusText: 'Conflict',
        }),
      );

      const request = client.request('/sessions');

      await expect(request).rejects.toBeInstanceOf(OpenWAHttpError);

      await expect(request).rejects.toMatchObject({
        status: 409,
        message: 'Erro OpenWA (409): Sessão já existe',
      });
    });

    it('deve preservar o status HTTP 404', async () => {
      fetchMock.mockResolvedValue(
        new Response('Sessão não encontrada', {
          status: 404,
          statusText: 'Not Found',
        }),
      );

      await expect(
        client.request('/sessions/inexistente'),
      ).rejects.toMatchObject({
        status: 404,
        message: 'Erro OpenWA (404): Sessão não encontrada',
      });
    });

    it('deve preservar o status HTTP 500', async () => {
      fetchMock.mockResolvedValue(
        new Response('Erro interno', {
          status: 500,
          statusText: 'Internal Server Error',
        }),
      );

      await expect(
        client.request('/sessions'),
      ).rejects.toMatchObject({
        status: 500,
        message: 'Erro OpenWA (500): Erro interno',
      });
    });

    it('deve identificar respostas JSON inválidas', async () => {
      fetchMock.mockResolvedValue(
        new Response('resposta inválida', {
          status: 200,
        }),
      );

      await expect(client.request('/sessions')).rejects.toThrow(
        'O OpenWA retornou uma resposta JSON inválida.',
      );
    });

    it('deve identificar falhas de conexão', async () => {
      fetchMock.mockRejectedValue(new Error('fetch failed'));

      await expect(client.request('/sessions')).rejects.toThrow(
        'Falha ao comunicar com o OpenWA: fetch failed',
      );
    });

    it('deve aceitar respostas HTTP 205 sem conteúdo', async () => {
      fetchMock.mockResolvedValue(
        new Response(null, {
          status: 205,
        }),
      );

      const result = await client.request<void>('/sessions');

      expect(result).toBeUndefined();
    });

    it('deve identificar quando o timeout de 15 segundos é excedido', async () => {
      vi.useFakeTimers();

      fetchMock.mockImplementation(
        (_url: string, options: RequestInit) =>
          new Promise((_, reject) => {
            const signal = options.signal as AbortSignal;

            signal.addEventListener(
              'abort',
              () => {
                reject(
                  new DOMException(
                    'The operation was aborted.',
                    'AbortError',
                  ),
                );
              },
              { once: true },
            );
          }),
      );

      const request = client.request('/sessions');

      const assertion = expect(request).rejects.toThrow(
        'Tempo limite de 15 segundos excedido ao conectar com o OpenWA.',
      );

      await vi.advanceTimersByTimeAsync(15000);

      await assertion;

      const requestOptions = fetchMock.mock.calls[0][1] as RequestInit;

      expect(requestOptions.signal?.aborted).toBe(true);
    });

    it('deve identificar o cancelamento externo durante a requisição', async () => {
      const externalController = new AbortController();

      fetchMock.mockImplementation(
        (_url: string, options: RequestInit) =>
          new Promise((_, reject) => {
            const signal = options.signal as AbortSignal;

            if (signal.aborted) {
              reject(
                new DOMException(
                  'The operation was aborted.',
                  'AbortError',
                ),
              );
              return;
            }

            signal.addEventListener(
              'abort',
              () => {
                reject(
                  new DOMException(
                    'The operation was aborted.',
                    'AbortError',
                  ),
                );
              },
              { once: true },
            );
          }),
      );

      const request = client.request('/sessions', {
        signal: externalController.signal,
      });

      externalController.abort();

      await expect(request).rejects.toThrow(
        'A requisição ao OpenWA foi cancelada.',
      );

      const requestOptions = fetchMock.mock.calls[0][1] as RequestInit;

      expect(requestOptions.signal?.aborted).toBe(true);
    });

    it('deve rejeitar uma requisição cujo sinal já estava cancelado', async () => {
      const externalController = new AbortController();

      externalController.abort();

      fetchMock.mockImplementation(
        (_url: string, options: RequestInit) =>
          new Promise((_, reject) => {
            const signal = options.signal as AbortSignal;

            if (signal.aborted) {
              reject(
                new DOMException(
                  'The operation was aborted.',
                  'AbortError',
                ),
              );
              return;
            }

            signal.addEventListener(
              'abort',
              () => {
                reject(
                  new DOMException(
                    'The operation was aborted.',
                    'AbortError',
                  ),
                );
              },
              { once: true },
            );
          }),
      );

      await expect(
        client.request('/sessions', {
          signal: externalController.signal,
        }),
      ).rejects.toThrow(
        'A requisição ao OpenWA foi cancelada.',
      );

      const requestOptions = fetchMock.mock.calls[0][1] as RequestInit;

      expect(requestOptions.signal?.aborted).toBe(true);
    });
  });
});