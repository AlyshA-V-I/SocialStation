import { describe, expect, it } from 'vitest';
import { UnauthorizedException } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import { ConfigService } from '@nestjs/config';

import { WebhookSignatureService } from './webhook-signature.service.js';

const SECRET = 'segredo-webhook-teste';

function createService(secret = SECRET) {
  const configService = {
    get: () => secret,
  } as unknown as ConfigService;

  return new WebhookSignatureService(configService);
}

function createSignature(rawBody: Buffer, secret = SECRET): string {
  return `sha256=${createHmac('sha256', secret).update(rawBody).digest('hex')}`;
}

describe('WebhookSignatureService', () => {
  const rawBody = Buffer.from(
    JSON.stringify({
      event: 'message',
      sessionId: 'sessao-teste',
    }),
  );

  it('deve aceitar uma assinatura válida', () => {
    const service = createService();
    const signature = createSignature(rawBody);

    expect(() => service.verify(rawBody, signature)).not.toThrow();
  });

  it('deve rejeitar uma assinatura inválida', () => {
    const service = createService();

    expect(() => service.verify(rawBody, 'sha256=assinatura-invalida')).toThrow(
      UnauthorizedException,
    );
  });

  it('deve rejeitar uma assinatura ausente', () => {
    const service = createService();

    expect(() => service.verify(rawBody, undefined)).toThrow(
      UnauthorizedException,
    );
  });

  it('deve rejeitar um corpo original ausente', () => {
    const service = createService();

    expect(() => service.verify(undefined, 'sha256=assinatura')).toThrow(
      UnauthorizedException,
    );
  });

  it('deve rejeitar uma assinatura de outro corpo', () => {
    const service = createService();

    const differentBody = Buffer.from(
      JSON.stringify({
        event: 'message',
        sessionId: 'outra-sessao',
      }),
    );

    const signature = createSignature(differentBody);

    expect(() => service.verify(rawBody, signature)).toThrow(
      UnauthorizedException,
    );
  });

  it('deve rejeitar quando o segredo não estiver configurado', () => {
    const service = createService('');

    const signature = createSignature(rawBody);

    expect(() => service.verify(rawBody, signature)).toThrow(
      UnauthorizedException,
    );
  });

  it('deve rejeitar uma assinatura gerada com outro segredo', () => {
    const service = createService();

    const signature = createSignature(rawBody, 'outro-segredo');

    expect(() => service.verify(rawBody, signature)).toThrow(
      UnauthorizedException,
    );
  });
});
