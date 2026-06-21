"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantContextMiddleware = void 0;
exports.runWithTenantContext = runWithTenantContext;
exports.getTenantContext = getTenantContext;
exports.optionalTenantContext = optionalTenantContext;
exports.tenantIdFromRequest = tenantIdFromRequest;
const node_async_hooks_1 = require("node:async_hooks");
const node_crypto_1 = require("node:crypto");
const common_1 = require("@nestjs/common");
const store = new node_async_hooks_1.AsyncLocalStorage();
function splitHeader(value) {
    if (Array.isArray(value))
        return value.flatMap((entry) => String(entry).split(','));
    if (value === undefined)
        return [];
    return String(value)
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
}
function runWithTenantContext(context, fn) {
    return store.run(context, fn);
}
function getTenantContext() {
    const context = store.getStore();
    if (!context)
        throw new common_1.BadRequestException('Tenant context is not available');
    return context;
}
function optionalTenantContext() {
    return store.getStore();
}
function tenantIdFromRequest(req) {
    const header = req.header('x-tenant-id');
    if (!header)
        throw new common_1.BadRequestException('x-tenant-id header is required');
    return header;
}
let TenantContextMiddleware = class TenantContextMiddleware {
    use(req, res, next) {
        const correlationId = req.header('x-correlation-id') ?? (0, node_crypto_1.randomUUID)();
        res.setHeader('x-correlation-id', correlationId);
        const context = {
            tenantId: req.header('x-tenant-id') ?? '00000000-0000-0000-0000-000000000001',
            userId: req.header('x-user-id') ?? undefined,
            facilityId: req.header('x-facility-id') ?? undefined,
            roles: splitHeader(req.header('x-roles')),
            permissions: splitHeader(req.header('x-permissions')),
            purposeOfUse: req.header('x-purpose-of-use') ?? 'treatment',
            breakGlass: req.header('x-break-glass') === 'true',
            correlationId,
        };
        runWithTenantContext(context, next);
    }
};
exports.TenantContextMiddleware = TenantContextMiddleware;
exports.TenantContextMiddleware = TenantContextMiddleware = __decorate([
    (0, common_1.Injectable)()
], TenantContextMiddleware);
//# sourceMappingURL=index.js.map