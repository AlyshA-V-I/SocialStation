import { describe, expect, it } from 'vitest';

import { validate } from './env.validation.js';

describe('Environment Validation', () => {
  it('deve utilizar os valores padrão', () => {
    const result = validate({});

    expect(result).toEqual({
      NODE_ENV: 'development',
      PORT: 3000,
      CORS_ORIGIN: 'http://localhost:5173',
    });
  });

  it('deve aceitar configurações personalizadas', () => {
    const result = validate({
      NODE_ENV: 'production',
      PORT: '4000',
      CORS_ORIGIN: 'https://socialstation.com',
    });

    expect(result).toEqual({
      NODE_ENV: 'production',
      PORT: 4000,
      CORS_ORIGIN: 'https://socialstation.com',
    });
  });

  it('deve rejeitar NODE_ENV inválido', () => {
    expect(() =>
      validate({
        NODE_ENV: 'staging',
      }),
    ).toThrow('NODE_ENV deve ser development, test ou production.');
  });

  it('deve rejeitar uma porta inválida', () => {
    expect(() =>
      validate({
        PORT: '70000',
      }),
    ).toThrow('PORT deve ser um número entre 1 e 65535.');
  });

  it('deve rejeitar uma origem CORS vazia', () => {
    expect(() =>
      validate({
        CORS_ORIGIN: ' ',
      }),
    ).toThrow('CORS_ORIGIN deve ser uma origem válida.');
  });
});
