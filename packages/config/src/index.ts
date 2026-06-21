import { z } from 'zod';

const boolString = z
  .string()
  .optional()
  .transform((value) => value === 'true');

const configSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  SERVICE_NAME: z.string().default('api-gateway'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().url().or(z.string().startsWith('postgresql://')),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  JWT_ISSUER: z.string().default('https://auth.local.hcloud'),
  JWT_AUDIENCE: z.string().default('hcloud-api'),
  JWT_JWKS_URI: z.string().optional(),
  JWT_SHARED_SECRET: z.string().min(24),
  AUTH_DISABLED: boolString.default('false'),
  FIELD_ENCRYPTION_KEY_BASE64: z.string().min(44),
  AZURE_OPENAI_ENDPOINT: z.string().optional(),
  AZURE_OPENAI_API_KEY: z.string().optional(),
  AZURE_OPENAI_DEPLOYMENT: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default('claude-3-5-sonnet-latest'),
  AZURE_STORAGE_CONNECTION_STRING: z.string().optional(),
  AZURE_SERVICE_BUS_CONNECTION_STRING: z.string().optional(),
  AZURE_KEY_VAULT_URL: z.string().optional(),
  OTEL_EXPORTER_OTLP_ENDPOINT: z.string().optional(),
  CORS_ORIGINS: z.string().default('http://localhost:5173'),
});

export type RuntimeConfig = z.infer<typeof configSchema>;

let cached: RuntimeConfig | undefined;

export function getConfig(): RuntimeConfig {
  if (!cached) {
    const parsed = configSchema.safeParse(process.env);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
      throw new Error(`Invalid runtime configuration: ${details}`);
    }
    cached = parsed.data;
  }
  return cached;
}

export function requireEnv(name: keyof RuntimeConfig): string {
  const value = getConfig()[name];
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Required environment variable ${String(name)} is not configured`);
  }
  return value;
}
