import { Injectable } from '@nestjs/common';

import { Prisma } from '../../../../generated/prisma/client.js';

import { PrismaService } from '../../../../database/prisma/prisma.service.js';

import type {
  WebhookIdempotencyEvent,
  WebhookIdempotencyInterface,
  WebhookIdempotencyStatus,
} from '../../domain/interfaces/webhook-idempotency.interface.js';

const PROCESSING_TIMEOUT_MS = 5 * 60 * 1000;

@Injectable()
export class PrismaWebhookIdempotencyStore implements WebhookIdempotencyInterface {
  constructor(private readonly prisma: PrismaService) {}

  async claim(
    event: WebhookIdempotencyEvent,
  ): Promise<WebhookIdempotencyStatus> {
    const now = new Date();

    try {
      await this.prisma.whatsAppWebhookEvent.create({
        data: {
          idempotencyKey: event.idempotencyKey,
          deliveryId: event.deliveryId,
          sessionId: event.sessionId,
          event: event.event,
          payload: event.payload as Prisma.InputJsonValue,
          status: 'PROCESSING',
          processingStartedAt: now,
          attempts: 1,
        },
      });

      return 'claimed';
    } catch (error) {
      if (
        typeof error !== 'object' ||
        error === null ||
        !('code' in error) ||
        error.code !== 'P2002'
      ) {
        throw error;
      }
    }

    const existing = await this.prisma.whatsAppWebhookEvent.findUnique({
      where: { idempotencyKey: event.idempotencyKey },
    });

    if (!existing) {
      throw new Error(
        'Não foi possível localizar o registro de idempotência após conflito.',
      );
    }

    if (existing.status === 'PROCESSED') {
      return 'already_processed';
    }

    if (
      existing.status === 'PROCESSING' &&
      existing.processingStartedAt &&
      now.getTime() - existing.processingStartedAt.getTime() <
        PROCESSING_TIMEOUT_MS
    ) {
      return 'already_processing';
    }

    const staleBefore = new Date(now.getTime() - PROCESSING_TIMEOUT_MS);

    const recovered = await this.prisma.whatsAppWebhookEvent.updateMany({
      where: {
        idempotencyKey: event.idempotencyKey,
        OR: [
          { status: 'FAILED' },
          {
            status: 'PROCESSING',
            OR: [
              { processingStartedAt: null },
              { processingStartedAt: { lt: staleBefore } },
            ],
          },
        ],
      },
      data: {
        status: 'PROCESSING',
        processingStartedAt: now,
        processedAt: null,
        attempts: { increment: 1 },
        lastError: null,
      },
    });

    if (recovered.count === 1) {
      return 'claimed';
    }

    const current = await this.prisma.whatsAppWebhookEvent.findUnique({
      where: { idempotencyKey: event.idempotencyKey },
    });

    if (current?.status === 'PROCESSED') {
      return 'already_processed';
    }

    return 'already_processing';
  }

  async markProcessed(idempotencyKey: string): Promise<void> {
    const result = await this.prisma.whatsAppWebhookEvent.updateMany({
      where: {
        idempotencyKey,
        status: 'PROCESSING',
      },
      data: {
        status: 'PROCESSED',
        processedAt: new Date(),
        processingStartedAt: null,
        lastError: null,
      },
    });

    if (result.count !== 1) {
      throw new Error(
        `Não foi possível marcar o webhook "${idempotencyKey}" como processado.`,
      );
    }
  }

  async release(idempotencyKey: string): Promise<void> {
    const result = await this.prisma.whatsAppWebhookEvent.updateMany({
      where: {
        idempotencyKey,
        status: 'PROCESSING',
      },
      data: {
        status: 'FAILED',
        processingStartedAt: null,
        lastError: 'Falha durante o processamento do webhook.',
      },
    });

    if (result.count !== 1) {
      throw new Error(
        `Não foi possível registrar a falha do webhook "${idempotencyKey}".`,
      );
    }
  }
}
