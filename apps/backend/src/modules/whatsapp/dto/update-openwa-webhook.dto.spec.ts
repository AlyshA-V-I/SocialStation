import { describe, expect, it } from 'vitest';
import { validateSync } from 'class-validator';

import { UpdateOpenWAWebhookDto } from './update-openwa-webhook.dto.js';

describe('UpdateOpenWAWebhookDto', () => {
  it('deve aceitar atualização dos eventos', () => {
    const dto = Object.assign(new UpdateOpenWAWebhookDto(), {
      events: ['message.received'],
    });

    expect(validateSync(dto)).toHaveLength(0);
  });

  it('deve aceitar atualização de retryCount', () => {
    const dto = Object.assign(new UpdateOpenWAWebhookDto(), {
      retryCount: 3,
    });

    expect(validateSync(dto)).toHaveLength(0);
  });

  it('deve aceitar active como booleano', () => {
    for (const active of [true, false]) {
      const dto = Object.assign(new UpdateOpenWAWebhookDto(), {
        active,
      });

      expect(validateSync(dto)).toHaveLength(0);
    }
  });

  it('deve rejeitar active como texto', () => {
    const dto = Object.assign(new UpdateOpenWAWebhookDto(), {
      active: 'false',
    });

    expect(validateSync(dto).length).toBeGreaterThan(0);
  });

  it('deve rejeitar eventos desconhecidos', () => {
    const dto = Object.assign(new UpdateOpenWAWebhookDto(), {
      events: ['evento.inexistente'],
    });

    expect(validateSync(dto).length).toBeGreaterThan(0);
  });

  it('deve rejeitar retryCount fora do intervalo', () => {
    const dto = Object.assign(new UpdateOpenWAWebhookDto(), {
      retryCount: 8,
    });

    expect(validateSync(dto).length).toBeGreaterThan(0);
  });
});
