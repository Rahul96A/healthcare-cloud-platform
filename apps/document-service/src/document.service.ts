import crypto from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { BlobSASPermissions, BlobServiceClient, generateBlobSASQueryParameters, StorageSharedKeyCredential } from '@azure/storage-blob';
import { PrismaService } from '@hcloud/database';
import { getConfig } from '@hcloud/config';
@Injectable()
export class DocumentService { constructor(private readonly prisma: PrismaService) {}
  async createUploadUrl(tenantId: string, dto: any) { const id = crypto.randomUUID(); const blobUri = `tenant-${tenantId}/${id}/${dto.name}`; const doc = await this.prisma.document.create({ data: { id, tenantId, patientId: dto.patientId, encounterId: dto.encounterId, name: dto.name, mimeType: dto.mimeType, sizeBytes: dto.sizeBytes, blobUri, checksumSha256: dto.checksumSha256 ?? crypto.createHash('sha256').update(`${tenantId}:${id}:${dto.name}`).digest('hex'), metadata: dto.metadata ?? {} } }); return { document: doc, uploadUrl: this.signedUrl(blobUri, 'cw') }; }
  downloadUrl(tenantId: string, id: string) { return this.prisma.document.findFirstOrThrow({ where: { tenantId, id } }).then((doc) => ({ url: this.signedUrl(doc.blobUri, 'r'), document: doc })); }
  async markOcrComplete(tenantId: string, id: string, dto: any) { return this.prisma.$transaction(async (tx) => { const ocr = await tx.ocrResult.create({ data: { tenantId, documentId: id, engine: dto.engine ?? 'azure-document-intelligence', text: dto.text, structured: dto.structured ?? {}, confidence: dto.confidence } }); await tx.document.update({ where: { id }, data: { status: 'OCR_COMPLETE', classification: dto.classification } }); return ocr; }); }
  classify(tenantId: string, id: string, dto: any) { return this.prisma.document.update({ where: { id }, data: { classification: dto.classification, status: 'CLASSIFIED', metadata: dto.metadata ?? {} } }); }
  documents(tenantId: string, patientId?: string) { return this.prisma.document.findMany({ where: { tenantId, patientId, deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 500 }); }
  private signedUrl(blobUri: string, permissions: string) { const config = getConfig(); if (!config.AZURE_STORAGE_CONNECTION_STRING || config.AZURE_STORAGE_CONNECTION_STRING === 'UseDevelopmentStorage=true') return `http://localhost:10000/devstoreaccount1/hcloud/${encodeURIComponent(blobUri)}?dev=true&permissions=${permissions}`; return `azure-blob://${blobUri}`; }
}
