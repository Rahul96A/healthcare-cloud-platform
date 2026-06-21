import crypto from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@hcloud/database';
import { getConfig } from '@hcloud/config';
import { AgentRuntime, AzureOpenAiProvider, ClaudeProvider, ModelRouter, PromptSafetyPolicy, Retriever, soapNotePrompt } from '@hcloud/ai-core';
import { encryptField, hashSha256 } from '@hcloud/security';

class PrismaRetriever implements Retriever {
  constructor(private readonly prisma: PrismaService) {}
  async search(query: string, tenantId: string, limit = 8) {
    const rows = await this.prisma.embeddingChunk.findMany({ where: { tenantId, content: { contains: query.split(/\s+/)[0] ?? query, mode: 'insensitive' }, deletedAt: null }, take: limit });
    return rows.map((row, index) => ({ documentId: row.documentId, chunkId: row.id, title: `Knowledge chunk ${row.chunkIndex}`, content: row.content, score: 1 - index / 100, metadata: row.metadata as Record<string, unknown> }));
  }
}

@Injectable()
export class AiService {
  private readonly safety = new PromptSafetyPolicy();
  constructor(private readonly prisma: PrismaService) {}
  private runtime() {
    const config = getConfig();
    const providers = [];
    if (config.AZURE_OPENAI_ENDPOINT && config.AZURE_OPENAI_API_KEY && config.AZURE_OPENAI_DEPLOYMENT) providers.push(new AzureOpenAiProvider(config.AZURE_OPENAI_ENDPOINT, config.AZURE_OPENAI_API_KEY, config.AZURE_OPENAI_DEPLOYMENT));
    if (config.ANTHROPIC_API_KEY) providers.push(new ClaudeProvider(config.ANTHROPIC_API_KEY, config.ANTHROPIC_MODEL));
    return new AgentRuntime(new ModelRouter(providers), this.safety);
  }
  async copilot(tenantId: string, dto: any) {
    const retriever = new PrismaRetriever(this.prisma);
    const result = await this.runtime().runClinicalAgent({ tenantId, question: dto.message, role: dto.role ?? 'DOCTOR', purposeOfUse: dto.purposeOfUse ?? 'treatment', hasPatientConsent: dto.hasPatientConsent ?? true, retriever, provider: dto.provider });
    const run = await this.prisma.aiRun.create({ data: { tenantId, patientId: dto.patientId, feature: 'copilot', provider: result.response.provider, model: result.response.model, status: 'COMPLETED', inputHash: hashSha256(dto.message), outputHash: hashSha256(result.response.content), humanReviewRequired: result.humanReviewRequired } });
    await this.prisma.aiOutput.create({ data: { tenantId, aiRunId: run.id, contentEncrypted: encryptField(result.response.content), structured: { content: result.response.content } } });
    for (const c of result.citations) await this.prisma.aiCitation.create({ data: { tenantId, aiRunId: run.id, sourceType: 'knowledge', sourceId: c.documentId, title: c.title, snippet: c.content.slice(0, 500), score: c.score } });
    return { runId: run.id, content: result.response.content, citations: result.citations, humanReviewRequired: true };
  }
  async generateSoap(tenantId: string, dto: any) {
    const retriever = new PrismaRetriever(this.prisma); const context = await retriever.search(dto.transcript, tenantId, 6);
    const messages = soapNotePrompt(dto.transcript, context.map((c) => c.content).join('\n'));
    const config = getConfig();
    const provider = config.AZURE_OPENAI_ENDPOINT && config.AZURE_OPENAI_API_KEY && config.AZURE_OPENAI_DEPLOYMENT ? new AzureOpenAiProvider(config.AZURE_OPENAI_ENDPOINT, config.AZURE_OPENAI_API_KEY, config.AZURE_OPENAI_DEPLOYMENT) : new ClaudeProvider(config.ANTHROPIC_API_KEY ?? '', config.ANTHROPIC_MODEL);
    const response = await provider.chat(messages, { temperature: 0.1, maxTokens: 2000 });
    const run = await this.prisma.aiRun.create({ data: { tenantId, patientId: dto.patientId, feature: 'clinical-note', provider: response.provider, model: response.model, status: 'REQUIRES_REVIEW', inputHash: hashSha256(dto.transcript), outputHash: hashSha256(response.content), humanReviewRequired: true } });
    await this.prisma.aiOutput.create({ data: { tenantId, aiRunId: run.id, contentEncrypted: encryptField(response.content), structured: { soapDraft: response.content } } });
    return { runId: run.id, soapDraft: response.content, humanReviewRequired: true };
  }
  extractPrescription(tenantId: string, dto: any) { const text = String(dto.text ?? ''); const medications = [...text.matchAll(/([A-Z][a-zA-Z]+)\s+(\d+\s?mg|\d+\s?mcg|\d+\s?ml)/g)].map((m) => ({ drugName: m[1], dose: m[2], confidence: 0.72 })); return this.prisma.aiRun.create({ data: { tenantId, patientId: dto.patientId, feature: 'prescription-extraction', provider: 'rules', model: 'regex-v1', status: 'COMPLETED', inputHash: hashSha256(text), outputHash: hashSha256(JSON.stringify(medications)), humanReviewRequired: true } }).then((run) => ({ runId: run.id, medications })); }
  async risk(tenantId: string, dto: any) { const encounters = await this.prisma.encounter.count({ where: { tenantId, patientId: dto.patientId, createdAt: { gte: new Date(Date.now() - 180 * 86400000) } } }); const meds = await this.prisma.prescription.count({ where: { tenantId, patientId: dto.patientId, status: { in: ['ACTIVE','SIGNED'] } } }); const score = Math.min(0.95, 0.1 + encounters * 0.08 + meds * 0.03); return this.prisma.riskScore.create({ data: { tenantId, patientId: dto.patientId, scoreType: dto.scoreType ?? 'READMISSION', score, riskLevel: score > 0.7 ? 'HIGH' : score > 0.4 ? 'MEDIUM' : 'LOW', features: { encounters, meds }, modelVersion: 'clinical-risk-rules-v1' } }); }
  noShow(tenantId: string, dto: any) { const score = Math.min(0.9, 0.12 + Number(dto.previousNoShows ?? 0) * 0.18 + (dto.sameDay ? 0.1 : 0)); return { tenantId, patientId: dto.patientId, appointmentId: dto.appointmentId, score, riskLevel: score > 0.5 ? 'HIGH' : 'LOW', modelVersion: 'no-show-rules-v1' }; }
}
