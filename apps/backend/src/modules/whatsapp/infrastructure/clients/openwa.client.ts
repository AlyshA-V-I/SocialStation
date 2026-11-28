import { HttpException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const REQUEST_TIMEOUT_MS = 15000;

export class OpenWAHttpError extends HttpException {
  constructor(
    status: number,
    responseBody: string,
  ) {
    const message = `Erro OpenWA (${status}): ${
      responseBody || 'Erro desconhecido'
    }`;

    super(message, status);

    this.name = 'OpenWAHttpError';
  }
}

@Injectable()
export class OpenWAClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(
    private readonly configService: ConfigService,
  ) {
    this.baseUrl = this.configService
      .get<string>(
        'OPENWA_BASE_URL',
        'http://localhost:2785/api',
      )
      .replace(/\/+$/, '');

    this.apiKey = this.configService.get<string>(
      'OPENWA_API_KEY',
      '',
    );
  }

  async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const normalizedEndpoint = endpoint.startsWith('/')
      ? endpoint
      : `/${endpoint}`;

    const url = `${this.baseUrl}${normalizedEndpoint}`;

    const controller = new AbortController();

    let timedOut = false;

    const timeout = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    const externalSignal = options.signal;

    const abortFromExternalSignal = () => {
      controller.abort(externalSignal?.reason);
    };

    if (externalSignal?.aborted) {
      abortFromExternalSignal();
    } else {
      externalSignal?.addEventListener(
        'abort',
        abortFromExternalSignal,
        { once: true },
      );
    }

    const headers = new Headers(options.headers);

    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    if (this.apiKey) {
      headers.set('X-API-Key', this.apiKey);
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      const responseText = await response.text();

      if (!response.ok) {
        throw new OpenWAHttpError(
          response.status,
          responseText || response.statusText,
        );
      }

      if (
        response.status === 204 ||
        response.status === 205 ||
        responseText.trim().length === 0
      ) {
        return undefined as T;
      }

      try {
        return JSON.parse(responseText) as T;
      } catch {
        throw new Error(
          'O OpenWA retornou uma resposta JSON inválida.',
        );
      }
    } catch (error) {
      if (timedOut) {
        throw new Error(
          `Tempo limite de ${REQUEST_TIMEOUT_MS / 1000} segundos excedido ao conectar com o OpenWA.`,
        );
      }

      if (externalSignal?.aborted) {
        throw new Error(
          'A requisição ao OpenWA foi cancelada.',
        );
      }

      if (error instanceof OpenWAHttpError) {
        throw error;
      }

      if (
        error instanceof Error &&
        error.message.startsWith('O OpenWA retornou')
      ) {
        throw error;
      }

      throw new Error(
        `Falha ao comunicar com o OpenWA: ${
          error instanceof Error
            ? error.message
            : 'Erro desconhecido'
        }`,
      );
    } finally {
      clearTimeout(timeout);

      externalSignal?.removeEventListener(
        'abort',
        abortFromExternalSignal,
      );
    }
  }
}
