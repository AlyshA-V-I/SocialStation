import { describe, expect, it } from 'vitest';
import { validate } from 'class-validator';
import { CreateWhatsAppSessionDto } from './create-whatsapp-session.dto';

describe('CreateWhatsAppSessionDto', () => {
  it('deve aceitar um nome de sessão válido', async () => {
    const dto = new CreateWhatsAppSessionDto();
    dto.name = 'socialstation-bot';

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('deve rejeitar um nome vazio', async () => {
    const dto = new CreateWhatsAppSessionDto();
    dto.name = '';

    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'name')).toBe(true);
  });

  it('deve rejeitar um valor que não seja texto', async () => {
    const dto = new CreateWhatsAppSessionDto();
    dto.name = 123 as unknown as string;

    const errors = await validate(dto);

    expect(
      errors.find((error) => error.property === 'name')?.constraints,
    ).toHaveProperty('isString');
  });

  it('deve rejeitar nomes com menos de 3 caracteres', async () => {
    const dto = new CreateWhatsAppSessionDto();
    dto.name = 'ab';

    const errors = await validate(dto);

    expect(
      errors.find((error) => error.property === 'name')?.constraints,
    ).toHaveProperty('minLength');
  });

  it('deve rejeitar nomes com mais de 50 caracteres', async () => {
    const dto = new CreateWhatsAppSessionDto();
    dto.name = 'a'.repeat(51);

    const errors = await validate(dto);

    expect(
      errors.find((error) => error.property === 'name')?.constraints,
    ).toHaveProperty('maxLength');
  });

  it('deve rejeitar caracteres não permitidos', async () => {
    const dto = new CreateWhatsAppSessionDto();
    dto.name = 'social_station';

    const errors = await validate(dto);

    expect(
      errors.find((error) => error.property === 'name')?.constraints,
    ).toHaveProperty('matches');
  });
});