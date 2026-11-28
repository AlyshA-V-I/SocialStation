import { describe, expect, it } from 'vitest';
import { validateSync } from 'class-validator';

import { CreateOpenWAWebhookDto } from './create-openwa-webhook.dto.js';

describe('CreateOpenWAWebhookDto', () => {
  it('deve aceitar os valores padrão', () => {
    const dto = new CreateOpenWAWebhookDto();

    expect(validateSync(dto)).toHaveLength(0);
  });

  it('deve aceitar eventos conhecidos', () => {
    const dto = Object.assign(new CreateOpenWAWebhookDto(), {
      events: ['message.received', 'session.status'],
    });

    expect(validateSync(dto)).toHaveLength(0);
  });

  it('deve aceitar o evento wildcard', () => {
    const dto = Object.assign(new CreateOpenWAWebhookDto(), {
      events: ['*'],
    });

    expect(validateSync(dto)).toHaveLength(0);
  });

  it('deve rejeitar eventos desconhecidos', () => {
    const dto = Object.assign(new CreateOpenWAWebhookDto(), {
      events: ['evento.inexistente'],
    });

    expect(validateSync(dto).length).toBeGreaterThan(0);
  });

  it('deve rejeitar lista de eventos vazia', () => {
    const dto = Object.assign(new CreateOpenWAWebhookDto(), {
      events: [],
    });

    expect(validateSync(dto).length).toBeGreaterThan(0);
  });

  it('deve aceitar retryCount entre zero e cinco', () => {
    for (const retryCount of [0, 1, 3, 5]) {
      const dto = Object.assign(new CreateOpenWAWebhookDto(), {
        retryCount,
      });

      expect(validateSync(dto)).toHaveLength(0);
    }
  });

  it('deve rejeitar retryCount fora do intervalo', () => {
    for (const retryCount of [-1, 6]) {
      const dto = Object.assign(new CreateOpenWAWebhookDto(), {
        retryCount,
      });

      expect(validateSync(dto).length).toBeGreaterThan(0);
    }
  });

  it('deve rejeitar retryCount não inteiro', () => {
    const dto = Object.assign(new CreateOpenWAWebhookDto(), {
      retryCount: 2.5,
    });

    expect(validateSync(dto).length).toBeGreaterThan(0);
  });
});