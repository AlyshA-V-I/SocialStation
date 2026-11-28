type Environment = 'development' | 'test' | 'production';

interface EnvironmentVariables {
  NODE_ENV: Environment;
  PORT: number;
  CORS_ORIGIN: string;
  OPENWA_BASE_URL: string;
  OPENWA_API_KEY: string;
  OPENWA_WEBHOOK_SECRET: string;
  WHATSAPP_WEBHOOK_PUBLIC_URL: string;
  DATABASE_URL: string;
  DIRECT_URL: string;
}

export function validate(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const nodeEnv = config.NODE_ENV ?? 'development';

  const allowedEnvironments: Environment[] = [
    'development',
    'test',
    'production',
  ];

  if (
    typeof nodeEnv !== 'string' ||
    !allowedEnvironments.includes(nodeEnv as Environment)
  ) {
    throw new Error('NODE_ENV deve ser development, test ou production.');
  }

  const port = Number(config.PORT ?? 3000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT deve ser um número entre 1 e 65535.');
  }

  const corsOrigin = config.CORS_ORIGIN ?? 'http://localhost:5173';

  if (typeof corsOrigin !== 'string' || corsOrigin.trim().length === 0) {
    throw new Error('CORS_ORIGIN deve ser uma origem válida.');
  }

  const openwaBaseUrl = config.OPENWA_BASE_URL ?? 'http://localhost:2785/api';

  if (typeof openwaBaseUrl !== 'string') {
    throw new Error('OPENWA_BASE_URL deve ser uma URL válida.');
  }

  try {
    new URL(openwaBaseUrl);
  } catch {
    throw new Error('OPENWA_BASE_URL deve ser uma URL válida.');
  }

  const openwaApiKey = config.OPENWA_API_KEY ?? '';

  if (typeof openwaApiKey !== 'string') {
    throw new Error('OPENWA_API_KEY deve ser um texto válido.');
  }

  const openwaWebhookSecret = config.OPENWA_WEBHOOK_SECRET;

  if (typeof openwaWebhookSecret !== 'string') {
    throw new Error('OPENWA_WEBHOOK_SECRET deve ser um texto válido.');
  }

  const secretLength = openwaWebhookSecret.trim().length;

  if (secretLength < 16 || secretLength > 255) {
    throw new Error(
      'OPENWA_WEBHOOK_SECRET deve conter entre 16 e 255 caracteres.',
    );
  }

  const webhookPublicUrl = config.WHATSAPP_WEBHOOK_PUBLIC_URL ?? '';

  if (typeof webhookPublicUrl !== 'string') {
    throw new Error(
      'WHATSAPP_WEBHOOK_PUBLIC_URL deve ser um texto válido.',
    );
  }

  if (webhookPublicUrl.trim().length > 0) {
    try {
      const parsed = new URL(webhookPublicUrl);
      const hostname = parsed.hostname.toLowerCase();
      const isLoopback = ['localhost', '127.0.0.1', '[::1]', '::1'].includes(
        hostname,
      );

      const validProtocol =
        parsed.protocol === 'https:' ||
        (parsed.protocol === 'http:' && isLoopback);

      if (
        !validProtocol ||
        parsed.username.length > 0 ||
        parsed.password.length > 0
      ) {
        throw new Error();
      }
    } catch {
      throw new Error(
        'WHATSAPP_WEBHOOK_PUBLIC_URL deve usar HTTPS ou HTTP somente para loopback.',
      );
    }
  }

  const databaseUrl = config.DATABASE_URL ?? '';
  const directUrl = config.DIRECT_URL ?? '';

  if (typeof databaseUrl !== 'string' || typeof directUrl !== 'string') {
    throw new Error('As URLs do banco de dados devem ser textos válidos.');
  }

  for (const [name, value] of [
    ['DATABASE_URL', databaseUrl],
    ['DIRECT_URL', directUrl],
  ]) {
    if (value.trim().length > 0) {
      try {
        const parsed = new URL(value);

        if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
          throw new Error();
        }
      } catch {
        throw new Error(`${name} deve ser uma URL PostgreSQL válida.`);
      }
    }
  }

  return {
    NODE_ENV: nodeEnv as Environment,
    PORT: port,
    CORS_ORIGIN: corsOrigin,
    OPENWA_BASE_URL: openwaBaseUrl,
    OPENWA_API_KEY: openwaApiKey,
    OPENWA_WEBHOOK_SECRET: openwaWebhookSecret,
    WHATSAPP_WEBHOOK_PUBLIC_URL: webhookPublicUrl.trim(),
    DATABASE_URL: databaseUrl,
    DIRECT_URL: directUrl,
  };
}