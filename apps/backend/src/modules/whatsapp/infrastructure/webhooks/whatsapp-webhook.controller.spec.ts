import { describe, expect, it, vi } from 'vitest';

import {
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';

import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';

import { WhatsAppWebhookController } from './whatsapp-webhook.controller.js';
import { WebhookSignatureService } from './webhook-signature.service.js';
import { WebhookPayloadValidator } from './webhook-payload.validator.js';
import { WebhookIdempotencyService } from '../../application/services/webhook-idempotency.service.js';
import { WhatsAppWebhookProcessor } from '../../application/services/whatsapp-webhook-processor.service.js';

describe('WhatsAppWebhookController', () => {
  const validPayload = {
    event: 'message.received',
    timestamp: '2026-11-27T13:00:00.000Z',
    sessionId: 'session-test',
    idempotencyKey: 'idempotency-test',
    deliveryId: 'delivery-test',
    data: {
      id: 'message-test',
      from: '5511999999999@c.us',
      body: 'Mensagem de teste',
    },
  };

  const rawBody = Buffer.from(JSON.stringify(validPayload));

  function createController(options?: {
    verify?: ReturnType<typeof vi.fn>;
    validate?: ReturnType<typeof vi.fn>;
    process?: ReturnType<typeof vi.fn>;
    processWebhook?: ReturnType<typeof vi.fn>;
  }) {
    const verify = options?.verify ?? vi.fn();
    const validate = options?.validate ?? vi.fn(() => true);

    const process =
      options?.process ??
      vi.fn(
        async (
          _event: unknown,
          handler: () => Promise<void>,
        ) => {
          await handler();
          return true;
        },
      );

    const processWebhook = options?.processWebhook ?? vi.fn();

    const controller = new WhatsAppWebhookController(
      { verify } as unknown as WebhookSignatureService,
      { validate } as unknown as WebhookPayloadValidator,
      { process } as unknown as WebhookIdempotencyService,
      { process: processWebhook } as unknown as WhatsAppWebhookProcessor,
    );

    return {
      controller,
      verify,
      validate,
      process,
      processWebhook,
    };
  }

  it('deve autenticar, validar, processar e registrar um webhook válido', async () => {
    const {
      controller,
      verify,
      validate,
      process,
      processWebhook,
    } = createController();

    const request = {
      rawBody,
      body: validPayload,
    } as RawBodyRequest<Request>;

    const result = await controller.receiveOpenWAWebhook(
      request,
      'sha256=assinatura-valida',
    );

    const expectedEvent = {
      idempotencyKey: 'idempotency-test',
      deliveryId: 'delivery-test',
      sessionId: 'session-test',
      event: 'message.received',
      payload: validPayload.data,
    };

    expect(verify).toHaveBeenCalledWith(
      rawBody,
      'sha256=assinatura-valida',
    );

    expect(validate).toHaveBeenCalledWith(validPayload);
    expect(process).toHaveBeenCalledWith(
      expectedEvent,
      expect.any(Function),
    );
    expect(processWebhook).toHaveBeenCalledWith(expectedEvent);

    expect(result).toEqual({
      received: true,
      processed: true,
      duplicate: false,
      event: 'message.received',
      deliveryId: 'delivery-test',
      message: 'Webhook autenticado e processado com sucesso.',
    });
  });

  it('não deve processar novamente um webhook duplicado', async () => {
    const process = vi.fn().mockResolvedValue(false);

    const {
      controller,
      processWebhook,
    } = createController({ process });

    const request = {
      rawBody,
      body: validPayload,
    } as RawBodyRequest<Request>;

    const result = await controller.receiveOpenWAWebhook(
      request,
      'sha256=assinatura-valida',
    );

    expect(process).toHaveBeenCalledOnce();
    expect(processWebhook).not.toHaveBeenCalled();

    expect(result).toEqual({
      received: true,
      processed: false,
      duplicate: true,
      event: 'message.received',
      deliveryId: 'delivery-test',
      message:
        'Webhook duplicado identificado; nenhum novo processamento foi executado.',
    });
  });

  it('deve rejeitar um webhook com assinatura inválida', async () => {
    const verify = vi.fn(() => {
      throw new UnauthorizedException('Assinatura inválida.');
    });

    const {
      controller,
      validate,
      process,
      processWebhook,
    } = createController({ verify });

    const request = {
      rawBody,
      body: validPayload,
    } as RawBodyRequest<Request>;

    await expect(
      controller.receiveOpenWAWebhook(
        request,
        'sha256=assinatura-invalida',
      ),
    ).rejects.toThrow(UnauthorizedException);

    expect(validate).not.toHaveBeenCalled();
    expect(process).not.toHaveBeenCalled();
    expect(processWebhook).not.toHaveBeenCalled();
  });

  it('deve rejeitar um corpo original ausente', async () => {
    const verify = vi.fn(() => {
      throw new UnauthorizedException('Corpo original ausente.');
    });

    const {
      controller,
      validate,
      process,
    } = createController({ verify });

    const request = {
      rawBody: undefined,
      body: validPayload,
    } as RawBodyRequest<Request>;

    await expect(
      controller.receiveOpenWAWebhook(
        request,
        'sha256=assinatura',
      ),
    ).rejects.toThrow(UnauthorizedException);

    expect(validate).not.toHaveBeenCalled();
    expect(process).not.toHaveBeenCalled();
  });

  it('deve rejeitar uma assinatura ausente', async () => {
    const verify = vi.fn(() => {
      throw new UnauthorizedException('Assinatura ausente.');
    });

    const {
      controller,
      validate,
      process,
    } = createController({ verify });

    const request = {
      rawBody,
      body: validPayload,
    } as RawBodyRequest<Request>;

    await expect(
      controller.receiveOpenWAWebhook(request, undefined),
    ).rejects.toThrow(UnauthorizedException);

    expect(verify).toHaveBeenCalledWith(rawBody, undefined);
    expect(validate).not.toHaveBeenCalled();
    expect(process).not.toHaveBeenCalled();
  });

  it('deve rejeitar um payload inválido', async () => {
    const validate = vi.fn(() => false);

    const {
      controller,
      verify,
      process,
    } = createController({ validate });

    const request = {
      rawBody,
      body: { event: 'evento.inexistente' },
    } as RawBodyRequest<Request>;

    await expect(
      controller.receiveOpenWAWebhook(
        request,
        'sha256=assinatura-valida',
      ),
    ).rejects.toThrow(BadRequestException);

    expect(verify).toHaveBeenCalled();
    expect(validate).toHaveBeenCalledWith(request.body);
    expect(process).not.toHaveBeenCalled();
  });

  it('deve propagar falhas de persistência e processamento', async () => {
    const process = vi.fn().mockRejectedValue(
      new Error('Falha no processamento do webhook.'),
    );

    const { controller } = createController({ process });

    const request = {
      rawBody,
      body: validPayload,
    } as RawBodyRequest<Request>;

    await expect(
      controller.receiveOpenWAWebhook(
        request,
        'sha256=assinatura-valida',
      ),
    ).rejects.toThrow('Falha no processamento do webhook.');
  });

  it('deve executar o processador dentro do controle de idempotência', async () => {
    const executionOrder: string[] = [];

    const verify = vi.fn(() => executionOrder.push('signature'));
    const validate = vi.fn(() => {
      executionOrder.push('payload');
      return true;
    });

    const processWebhook = vi.fn(async () => {
      executionOrder.push('business-processing');
    });

    const process = vi.fn(
      async (
        _event: unknown,
        handler: () => Promise<void>,
      ) => {
        executionOrder.push('idempotency-claim');
        await handler();
        executionOrder.push('idempotency-complete');
        return true;
      },
    );

    const { controller } = createController({
      verify,
      validate,
      process,
      processWebhook,
    });

    const request = {
      rawBody,
      body: validPayload,
    } as RawBodyRequest<Request>;

    await controller.receiveOpenWAWebhook(
      request,
      'sha256=assinatura-valida',
    );

    expect(executionOrder).toEqual([
      'signature',
      'payload',
      'idempotency-claim',
      'business-processing',
      'idempotency-complete',
    ]);
  });
});