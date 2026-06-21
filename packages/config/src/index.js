"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConfig = getConfig;
exports.requireEnv = requireEnv;
const zod_1 = require("zod");
const boolString = zod_1.z
    .string()
    .optional()
    .transform((value) => value === 'true');
const configSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(['development', 'test', 'staging', 'production']).default('development'),
    SERVICE_NAME: zod_1.z.string().default('api-gateway'),
    PORT: zod_1.z.coerce.number().int().positive().default(3000),
    DATABASE_URL: zod_1.z.string().url().or(zod_1.z.string().startsWith('postgresql://')),
    REDIS_URL: zod_1.z.string().default('redis://localhost:6379'),
    JWT_ISSUER: zod_1.z.string().default('https://auth.local.hcloud'),
    JWT_AUDIENCE: zod_1.z.string().default('hcloud-api'),
    JWT_JWKS_URI: zod_1.z.string().optional(),
    JWT_SHARED_SECRET: zod_1.z.string().min(24),
    AUTH_DISABLED: boolString.default('false'),
    FIELD_ENCRYPTION_KEY_BASE64: zod_1.z.string().min(44),
    AZURE_OPENAI_ENDPOINT: zod_1.z.string().optional(),
    AZURE_OPENAI_API_KEY: zod_1.z.string().optional(),
    AZURE_OPENAI_DEPLOYMENT: zod_1.z.string().optional(),
    ANTHROPIC_API_KEY: zod_1.z.string().optional(),
    ANTHROPIC_MODEL: zod_1.z.string().default('claude-3-5-sonnet-latest'),
    AZURE_STORAGE_CONNECTION_STRING: zod_1.z.string().optional(),
    AZURE_SERVICE_BUS_CONNECTION_STRING: zod_1.z.string().optional(),
    AZURE_KEY_VAULT_URL: zod_1.z.string().optional(),
    OTEL_EXPORTER_OTLP_ENDPOINT: zod_1.z.string().optional(),
    CORS_ORIGINS: zod_1.z.string().default('http://localhost:5173'),
});
let cached;
function getConfig() {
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
function requireEnv(name) {
    const value = getConfig()[name];
    if (typeof value !== 'string' || value.length === 0) {
        throw new Error(`Required environment variable ${String(name)} is not configured`);
    }
    return value;
}
//# sourceMappingURL=index.js.map