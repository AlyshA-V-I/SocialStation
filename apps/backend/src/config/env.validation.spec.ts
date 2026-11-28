import { describe, expect, it } from 'vitest';

import { validate } from './env.validation.js';

const VALID_SECRET = 'segredo-webhook-teste';

function validateWithDefaults(
  overrides: Record<string, unknown> = {},
) {
  return validate({
    OPENWA_WEBHOOK_SECRET: VALID_SECRET,
    ...overrides,
  });
}

const WEBHOOK_URL_ERROR =
  'WHATSAPP_WEBHOOK_PUBLIC_URL deve usar HTTPS ou HTTP somente para loopback.';

describe('Environment Validation', () => {
  it('deve utilizar os valores padrão', () => {
    const result = validateWithDefaults();

    expect(result).toEqual({
      NODE_ENV: 'development',
      PORT: 3000,
      CORS_ORIGIN: 'http://localhost:5173',
      OPENWA_BASE_URL: 'http://localhost:2785/api',
      OPENWA_API_KEY: '',
      OPENWA_WEBHOOK_SECRET: VALID_SECRET,
      WHATSAPP_WEBHOOK_PUBLIC_URL: '',
      DATABASE_URL: '',
      DIRECT_URL: '',
    });
  });

  it('deve aceitar configurações personalizadas', () => {
    const result = validateWithDefaults({
      NODE_ENV: 'production',
      PORT: '4000',
      CORS_ORIGIN: 'https://socialstation.com',
      OPENWA_BASE_URL: 'http://192.168.1.100:2785/api',
      OPENWA_API_KEY: 'chave-de-teste',
      OPENWA_WEBHOOK_SECRET: 'segredo-webhook-teste',
      WHATSAPP_WEBHOOK_PUBLIC_URL:
        'https://socialstation.com/whatsapp/webhooks/openwa',
      DATABASE_URL: 'postgresql://user:pass@host/db',
      DIRECT_URL: 'postgresql://user:pass@host/db',
    });

    expect(result).toEqual({
      NODE_ENV: 'production',
      PORT: 4000,
      CORS_ORIGIN: 'https://socialstation.com',
      OPENWA_BASE_URL: 'http://192.168.1.100:2785/api',
      OPENWA_API_KEY: 'chave-de-teste',
      OPENWA_WEBHOOK_SECRET: 'segredo-webhook-teste',
      WHATSAPP_WEBHOOK_PUBLIC_URL:
        'https://socialstation.com/whatsapp/webhooks/openwa',
      DATABASE_URL: 'postgresql://user:pass@host/db',
      DIRECT_URL: 'postgresql://user:pass@host/db',
    });
  });

  it('deve rejeitar NODE_ENV inválido', () => {
    expect(() =>
      validateWithDefaults({ NODE_ENV: 'staging' }),
    ).toThrow('NODE_ENV deve ser development, test ou production.');
  });

  it('deve rejeitar uma porta inválida', () => {
    expect(() =>
      validateWithDefaults({ PORT: '70000' }),
    ).toThrow('PORT deve ser um número entre 1 e 65535.');
  });

  it('deve rejeitar uma origem CORS vazia', () => {
    expect(() =>
      validateWithDefaults({ CORS_ORIGIN: ' ' }),
    ).toThrow('CORS_ORIGIN deve ser uma origem válida.');
  });

  it('deve utilizar a URL padrão do OpenWA', () => {
    const result = validateWithDefaults();

    expect(result.OPENWA_BASE_URL).toBe('http://localhost:2785/api');
  });

  it('deve aceitar uma URL personalizada do OpenWA', () => {
    const result = validateWithDefaults({
      OPENWA_BASE_URL: 'http://localhost:3001/api',
    });

    expect(result.OPENWA_BASE_URL).toBe('http://localhost:3001/api');
  });

  it('deve aceitar uma chave de API personalizada', () => {
    const result = validateWithDefaults({
      OPENWA_API_KEY: 'chave-de-teste',
    });

    expect(result.OPENWA_API_KEY).toBe('chave-de-teste');
  });

  it('deve rejeitar uma URL inválida do OpenWA', () => {
    expect(() =>
      validateWithDefaults({ OPENWA_BASE_URL: 'endereco-invalido' }),
    ).toThrow('OPENWA_BASE_URL deve ser uma URL válida.');
  });

  it('deve aceitar um segredo personalizado para webhooks', () => {
    const result = validateWithDefaults({
      OPENWA_WEBHOOK_SECRET: 'meu-segredo-seguro',
    });

    expect(result.OPENWA_WEBHOOK_SECRET).toBe('meu-segredo-seguro');
  });

  it('deve rejeitar segredo de webhook ausente', () => {
    expect(() => validate({})).toThrow(
      'OPENWA_WEBHOOK_SECRET deve ser um texto válido.',
    );
  });

  it('deve rejeitar segredo de webhook vazio', () => {
    expect(() =>
      validateWithDefaults({ OPENWA_WEBHOOK_SECRET: '' }),
    ).toThrow('OPENWA_WEBHOOK_SECRET deve conter entre 16 e 255 caracteres.');
  });

  it('deve rejeitar segredo de webhook com menos de 16 caracteres', () => {
    expect(() =>
      validateWithDefaults({ OPENWA_WEBHOOK_SECRET: '123456789012345' }),
    ).toThrow('OPENWA_WEBHOOK_SECRET deve conter entre 16 e 255 caracteres.');
  });

  it('deve rejeitar segredo de webhook com mais de 255 caracteres', () => {
    expect(() =>
      validateWithDefaults({ OPENWA_WEBHOOK_SECRET: 'a'.repeat(256) }),
    ).toThrow('OPENWA_WEBHOOK_SECRET deve conter entre 16 e 255 caracteres.');
  });

  it('deve rejeitar segredo composto somente por espaços', () => {
    expect(() =>
      validateWithDefaults({ OPENWA_WEBHOOK_SECRET: ' '.repeat(32) }),
    ).toThrow('OPENWA_WEBHOOK_SECRET deve conter entre 16 e 255 caracteres.');
  });

  it('deve rejeitar um segredo de webhook que não seja texto', () => {
    expect(() =>
      validateWithDefaults({ OPENWA_WEBHOOK_SECRET: 12345 }),
    ).toThrow('OPENWA_WEBHOOK_SECRET deve ser um texto válido.');
  });

  it('deve aceitar URLs PostgreSQL para o Neon', () => {
    const result = validateWithDefaults({
      DATABASE_URL: 'postgresql://user:pass@host/db',
      DIRECT_URL: 'postgres://user:pass@host/db',
    });

    expect(result.DATABASE_URL).toBe('postgresql://user:pass@host/db');
    expect(result.DIRECT_URL).toBe('postgres://user:pass@host/db');
  });

  it('deve rejeitar uma URL de banco com protocolo inválido', () => {
    expect(() =>
      validateWithDefaults({ DATABASE_URL: 'https://host/db' }),
    ).toThrow('DATABASE_URL deve ser uma URL PostgreSQL válida.');
  });

  it('deve rejeitar uma variável de banco que não seja texto', () => {
    expect(() =>
      validateWithDefaults({ DIRECT_URL: 12345 }),
    ).toThrow('As URLs do banco de dados devem ser textos válidos.');
  });

  it('deve aceitar a URL HTTPS pública do webhook', () => {
    const result = validateWithDefaults({
      WHATSAPP_WEBHOOK_PUBLIC_URL:
        'https://socialstation.com/whatsapp/webhooks/openwa',
    });

    expect(result.WHATSAPP_WEBHOOK_PUBLIC_URL).toBe(
      'https://socialstation.com/whatsapp/webhooks/openwa',
    );
  });

  it('deve permitir a URL pública do webhook vazia', () => {
    const result = validateWithDefaults({
      WHATSAPP_WEBHOOK_PUBLIC_URL: '',
    });

    expect(result.WHATSAPP_WEBHOOK_PUBLIC_URL).toBe('');
  });

  it('deve aceitar HTTP em localhost', () => {
    const url = 'http://localhost:3000/whatsapp/webhooks/openwa';

    expect(
      validateWithDefaults({ WHATSAPP_WEBHOOK_PUBLIC_URL: url })
        .WHATSAPP_WEBHOOK_PUBLIC_URL,
    ).toBe(url);
  });

  it('deve aceitar HTTP em 127.0.0.1', () => {
    const url = 'http://127.0.0.1:3000/whatsapp/webhooks/openwa';

    expect(
      validateWithDefaults({ WHATSAPP_WEBHOOK_PUBLIC_URL: url })
        .WHATSAPP_WEBHOOK_PUBLIC_URL,
    ).toBe(url);
  });

  it('deve aceitar HTTP em IPv6 loopback', () => {
    const url = 'http://[::1]:3000/whatsapp/webhooks/openwa';

    expect(
      validateWithDefaults({ WHATSAPP_WEBHOOK_PUBLIC_URL: url })
        .WHATSAPP_WEBHOOK_PUBLIC_URL,
    ).toBe(url);
  });

  it('deve rejeitar HTTP em endereço IP privado da rede', () => {
    expect(() =>
      validateWithDefaults({
        WHATSAPP_WEBHOOK_PUBLIC_URL:
          'http://192.168.1.10:3000/whatsapp/webhooks/openwa',
      }),
    ).toThrow(WEBHOOK_URL_ERROR);
  });

  it('deve rejeitar HTTP em domínio externo', () => {
    expect(() =>
      validateWithDefaults({
        WHATSAPP_WEBHOOK_PUBLIC_URL:
          'http://socialstation.com/whatsapp/webhooks/openwa',
      }),
    ).toThrow(WEBHOOK_URL_ERROR);
  });

  it('deve rejeitar credenciais em URL HTTP de loopback', () => {
    expect(() =>
      validateWithDefaults({
        WHATSAPP_WEBHOOK_PUBLIC_URL:
          'http://usuario:senha@localhost:3000/webhook',
      }),
    ).toThrow(WEBHOOK_URL_ERROR);
  });

  it('deve rejeitar credenciais em URL HTTPS', () => {
    expect(() =>
      validateWithDefaults({
        WHATSAPP_WEBHOOK_PUBLIC_URL:
          'https://usuario:senha@socialstation.com/webhook',
      }),
    ).toThrow(WEBHOOK_URL_ERROR);
  });

  it('deve rejeitar URL inválida para o webhook público', () => {
    expect(() =>
      validateWithDefaults({
        WHATSAPP_WEBHOOK_PUBLIC_URL: 'endereco-invalido',
      }),
    ).toThrow(WEBHOOK_URL_ERROR);
  });

  it('deve rejeitar URL pública do webhook que não seja texto', () => {
    expect(() =>
      validateWithDefaults({ WHATSAPP_WEBHOOK_PUBLIC_URL: 12345 }),
    ).toThrow('WHATSAPP_WEBHOOK_PUBLIC_URL deve ser um texto válido.');
  });
});