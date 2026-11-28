import { describe, expect, it } from 'vitest';
import { validate } from 'class-validator';
import { SendTextMessageDto } from './send-text-message.dto';

describe('SendTextMessageDto', () => {
  it('deve aceitar um telefone internacional válido', async () => {
    const dto = new SendTextMessageDto();
    dto.sessionId = 'session-123';
    dto.to = '5521999999999';
    dto.text = 'Olá!';

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('deve rejeitar um destinatário vazio', async () => {
    const dto = new SendTextMessageDto();
    dto.sessionId = 'session-123';
    dto.to = '';
    dto.text = 'Olá!';

    const errors = await validate(dto);

    expect(errors.find((error) => error.property === 'to')).toBeDefined();
  });

  it('deve rejeitar um destinatário que não seja texto', async () => {
    const dto = new SendTextMessageDto();
    dto.sessionId = 'session-123';
    dto.to = 5521999999999 as unknown as string;
    dto.text = 'Olá!';

    const errors = await validate(dto);

    expect(
      errors.find((error) => error.property === 'to')?.constraints,
    ).toHaveProperty('isString');
  });

  it('deve rejeitar números com menos de 8 dígitos', async () => {
    const dto = new SendTextMessageDto();
    dto.sessionId = 'session-123';
    dto.to = '5521999';
    dto.text = 'Olá!';

    const errors = await validate(dto);

    expect(
      errors.find((error) => error.property === 'to')?.constraints,
    ).toHaveProperty('matches');
  });

  it('deve rejeitar números com mais de 15 dígitos', async () => {
    const dto = new SendTextMessageDto();
    dto.sessionId = 'session-123';
    dto.to = '1234567890123456';
    dto.text = 'Olá!';

    const errors = await validate(dto);

    expect(
      errors.find((error) => error.property === 'to')?.constraints,
    ).toHaveProperty('matches');
  });

  it('deve rejeitar números começando com zero', async () => {
    const dto = new SendTextMessageDto();
    dto.sessionId = 'session-123';
    dto.to = '05521999999999';
    dto.text = 'Olá!';

    const errors = await validate(dto);

    expect(
      errors.find((error) => error.property === 'to')?.constraints,
    ).toHaveProperty('matches');
  });

  it('deve rejeitar números com sinal de mais, espaços ou hífens', async () => {
    const destinatarios = [
      '+5521999999999',
      '55 21 999999999',
      '55-21-999999999',
    ];

    for (const destinatario of destinatarios) {
      const dto = new SendTextMessageDto();
      dto.sessionId = 'session-123';
      dto.to = destinatario;
      dto.text = 'Olá!';

      const errors = await validate(dto);

      expect(
        errors.find((error) => error.property === 'to')?.constraints,
      ).toHaveProperty('matches');
    }
  });

  it('deve rejeitar um JID em vez de um telefone', async () => {
    const dto = new SendTextMessageDto();
    dto.sessionId = 'session-123';
    dto.to = '5521999999999@c.us';
    dto.text = 'Olá!';

    const errors = await validate(dto);

    expect(
      errors.find((error) => error.property === 'to')?.constraints,
    ).toHaveProperty('matches');
  });
});