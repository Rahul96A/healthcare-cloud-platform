"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NestPinoLogger = void 0;
exports.createLogger = createLogger;
const pino_1 = __importDefault(require("pino"));
const config_1 = require("../../config/src");
function createLogger(bindings = {}) {
    const config = (0, config_1.getConfig)();
    return (0, pino_1.default)({
        name: config.SERVICE_NAME,
        level: process.env.LOG_LEVEL ?? (config.NODE_ENV === 'production' ? 'info' : 'debug'),
        redact: {
            paths: [
                'req.headers.authorization',
                'req.headers.cookie',
                'password',
                'token',
                'accessToken',
                'refreshToken',
                'ssn',
                'nationalId',
                'medicalRecordNumber',
                'phi',
            ],
            censor: '[REDACTED]',
        },
        base: { service: config.SERVICE_NAME, ...bindings },
        timestamp: pino_1.default.stdTimeFunctions.isoTime,
    });
}
class NestPinoLogger {
    logger = createLogger();
    log(message, context) { this.logger.info({ context }, String(message)); }
    error(message, trace, context) { this.logger.error({ context, trace }, String(message)); }
    warn(message, context) { this.logger.warn({ context }, String(message)); }
    debug(message, context) { this.logger.debug({ context }, String(message)); }
    verbose(message, context) { this.logger.trace({ context }, String(message)); }
}
exports.NestPinoLogger = NestPinoLogger;
//# sourceMappingURL=index.js.map