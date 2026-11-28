import { describe, expect, it } from 'vitest';

import { WebhookPayloadValidator } from './webhook-payload.validator.js';

describe('WebhookPayloadValidator', () => {
  const validator = new WebhookPayloadValidator();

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

  it('deve aceitar um payload válido', () => {
    expect(validator.validate(validPayload)).toBe(true);
  });

  it('deve aceitar outros eventos reconhecidos', () => {
    const payload = {
      ...validPayload,
      event: 'session.status',
    };

    expect(validator.validate(payload)).toBe(true);
  });

  it('deve aceitar o evento especial de teste do OpenWA', () => {
    const payload = {
      ...validPayload,
      event: 'test',
    };

    expect(validator.validate(payload)).toBe(true);
  });

  it('deve rejeitar um payload nulo', () => {
    expect(validator.validate(null)).toBe(false);
  });

  it('deve rejeitar um payload que não seja objeto', () => {
    expect(validator.validate('payload inválido')).toBe(false);
  });

  it('deve rejeitar um array', () => {
    expect(validator.validate([])).toBe(false);
  });

  it('deve rejeitar um evento desconhecido', () => {
    const payload = {
      ...validPayload,
      event: 'evento.inexistente',
    };

    expect(validator.validate(payload)).toBe(false);
  });

  it('deve rejeitar um timestamp inválido', () => {
    const payload = {
      ...validPayload,
      timestamp: 'data-invalida',
    };

    expect(validator.validate(payload)).toBe(false);
  });

  it('deve rejeitar uma sessão ausente', () => {
    const payload = {
      ...validPayload,
      sessionId: '',
    };

    expect(validator.validate(payload)).toBe(false);
  });

  it('deve rejeitar uma chave de idempotência ausente', () => {
    const payload = {
      ...validPayload,
      idempotencyKey: '',
    };

    expect(validator.validate(payload)).toBe(false);
  });

  it('deve rejeitar um identificador de entrega ausente', () => {
    const payload = {
      ...validPayload,
      deliveryId: '',
    };

    expect(validator.validate(payload)).toBe(false);
  });

  it('deve rejeitar dados ausentes', () => {
    const payload = {
      ...validPayload,
      data: null,
    };

    expect(validator.validate(payload)).toBe(false);
  });

  it('deve rejeitar dados que sejam um array', () => {
    const payload = {
      ...validPayload,
      data: [],
    };

    expect(validator.validate(payload)).toBe(false);
  });
});
