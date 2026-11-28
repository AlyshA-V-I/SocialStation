import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';

import { OpenWAClient } from '../clients/openwa.client.js';

import { OPENWA_WEBHOOK_EVENTS } from '../../domain/types/whatsapp-webhook.types.js';

import { CreateOpenWAWebhookDto } from '../../dto/create-openwa-webhook.dto.js';
import { UpdateOpenWAWebhookDto } from '../../dto/update-openwa-webhook.dto.js';

@Injectable()
export class OpenWAWebhookService {
  constructor(
    private readonly client: OpenWAClient,
    private readonly configService: ConfigService,
  ) {}

  private encodePath(value: string): string {
    return encodeURIComponent(value);
  }

  private getPublicUrl(): string {
    const url = this.configService
      .get<string>('WHATSAPP_WEBHOOK_PUBLIC_URL', '')
      .trim();

    if (!url) {
      throw new ServiceUnavailableException(
        'A URL pública do webhook não está configurada.',
      );
    }

    return url;
  }

  private getWebhookSecret(): string {
    const secret = this.configService
      .get<string>('OPENWA_WEBHOOK_SECRET', '')
      .trim();

    if (secret.length < 16 || secret.length > 255) {
      throw new ServiceUnavailableException(
        'O segredo de assinatura do webhook não está configurado corretamente.',
      );
    }

    return secret;
  }

  async create(
    sessionId: string,
    dto: CreateOpenWAWebhookDto,
  ) {
    if (!sessionId?.trim()) {
      throw new BadRequestException(
        'O ID da sessão é obrigatório.',
      );
    }

    const body = {
      url: this.getPublicUrl(),
      events: dto.events ?? [...OPENWA_WEBHOOK_EVENTS],
      secret: this.getWebhookSecret(),
      retryCount: dto.retryCount ?? 3,
    };

    return this.client.request(
      `/sessions/${this.encodePath(sessionId)}/webhooks`,
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
    );
  }

  async list(sessionId: string) {
    return this.client.request(
      `/sessions/${this.encodePath(sessionId)}/webhooks`,
    );
  }

  async get(
    sessionId: string,
    webhookId: string,
  ) {
    return this.client.request(
      `/sessions/${this.encodePath(sessionId)}/webhooks/${this.encodePath(webhookId)}`,
    );
  }

  async update(
    sessionId: string,
    webhookId: string,
    dto: UpdateOpenWAWebhookDto,
  ) {
    const body: Record<string, unknown> = {};

    if (dto.events !== undefined) {
      body.events = dto.events;
    }

    if (dto.retryCount !== undefined) {
      body.retryCount = dto.retryCount;
    }

    if (dto.active !== undefined) {
      body.active = dto.active;
    }

    if (Object.keys(body).length === 0) {
      throw new BadRequestException(
        'Informe pelo menos um campo para atualizar o webhook.',
      );
    }

    return this.client.request(
      `/sessions/${this.encodePath(sessionId)}/webhooks/${this.encodePath(webhookId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(body),
      },
    );
  }

  async test(
    sessionId: string,
    webhookId: string,
  ) {
    return this.client.request(
      `/sessions/${this.encodePath(sessionId)}/webhooks/${this.encodePath(webhookId)}/test`,
      {
        method: 'POST',
      },
    );
  }

  async delete(
    sessionId: string,
    webhookId: string,
  ) {
    await this.client.request(
      `/sessions/${this.encodePath(sessionId)}/webhooks/${this.encodePath(webhookId)}`,
      {
        method: 'DELETE',
      },
    );

    return {
      success: true,
      sessionId,
      webhookId,
    };
  }
}