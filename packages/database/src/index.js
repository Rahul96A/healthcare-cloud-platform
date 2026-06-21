"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantCrudRepository = exports.DatabaseModule = exports.PrismaService = void 0;
exports.tenantId = tenantId;
exports.optionalTenantId = optionalTenantId;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const tenant_context_1 = require("../../tenant-context/src");
let PrismaService = class PrismaService extends client_1.PrismaClient {
    async onModuleInit() {
        await this.$connect();
    }
    async onModuleDestroy() {
        await this.$disconnect();
    }
    async withTenant(tenantId, fn) {
        await this.$executeRawUnsafe(`select set_config('app.tenant_id', $1, true)`, tenantId);
        return fn();
    }
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = __decorate([
    (0, common_1.Injectable)()
], PrismaService);
let DatabaseModule = class DatabaseModule {
};
exports.DatabaseModule = DatabaseModule;
exports.DatabaseModule = DatabaseModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        providers: [PrismaService],
        exports: [PrismaService],
    })
], DatabaseModule);
class TenantCrudRepository {
    prisma;
    modelName;
    searchFields;
    constructor(prisma, modelName, searchFields = []) {
        this.prisma = prisma;
        this.modelName = modelName;
        this.searchFields = searchFields;
    }
    delegate() {
        const delegate = this.prisma[this.modelName];
        if (!delegate)
            throw new Error(`Prisma model delegate ${this.modelName} is not available`);
        return delegate;
    }
    buildWhere(tenantId, query = {}) {
        const where = { tenantId, deletedAt: null };
        if (query.search && this.searchFields.length > 0) {
            where.OR = this.searchFields.map((field) => ({ [field]: { contains: query.search, mode: 'insensitive' } }));
        }
        for (const [key, value] of Object.entries(query.filters ?? {})) {
            if (value !== undefined && value !== '')
                where[key] = value;
        }
        return where;
    }
    async create(tenantId, data) {
        return this.delegate().create({ data: { ...data, tenantId } });
    }
    async list(tenantId, query = {}) {
        const page = Math.max(query.page ?? 1, 1);
        const pageSize = Math.min(Math.max(query.pageSize ?? 50, 1), 200);
        const [field, directionRaw] = (query.sort ?? 'createdAt:desc').split(':');
        const direction = directionRaw === 'asc' ? 'asc' : 'desc';
        const where = this.buildWhere(tenantId, query);
        const [data, total] = await this.prisma.$transaction([
            this.delegate().findMany({ where, skip: (page - 1) * pageSize, take: pageSize, orderBy: { [field]: direction } }),
            this.delegate().count({ where }),
        ]);
        return { data, total, page, pageSize };
    }
    async get(tenantId, id) {
        const result = await this.delegate().findFirst({ where: { id, tenantId, deletedAt: null } });
        if (!result)
            throw new Error(`${this.modelName} ${id} was not found`);
        return result;
    }
    async update(tenantId, id, data) {
        await this.get(tenantId, id);
        return this.delegate().update({ where: { id }, data });
    }
    async softDelete(tenantId, id) {
        await this.get(tenantId, id);
        return this.delegate().update({ where: { id }, data: { deletedAt: new Date() } });
    }
}
exports.TenantCrudRepository = TenantCrudRepository;
function tenantId() {
    return (0, tenant_context_1.getTenantContext)().tenantId;
}
function optionalTenantId() {
    return (0, tenant_context_1.optionalTenantContext)()?.tenantId;
}
//# sourceMappingURL=index.js.map