type Environment = 'development' | 'test' | 'production';

interface EnvironmentVariables {
  NODE_ENV: Environment;
  PORT: number;
  CORS_ORIGIN: string;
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

  return {
    NODE_ENV: nodeEnv as Environment,
    PORT: port,
    CORS_ORIGIN: corsOrigin,
  };
}
