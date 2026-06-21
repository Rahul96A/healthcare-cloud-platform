import crypto from 'node:crypto';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
}

export interface ModelResponse {
  provider: string;
  model: string;
  content: string;
  inputTokens?: number;
  outputTokens?: number;
  raw?: unknown;
}

export interface LlmProvider {
  name: string;
  chat(messages: ChatMessage[], options?: { temperature?: number; maxTokens?: number }): Promise<ModelResponse>;
}

export class AzureOpenAiProvider implements LlmProvider {
  readonly name = 'azure-openai';
  constructor(private readonly endpoint: string, private readonly apiKey: string, private readonly deployment: string) {}
  async chat(messages: ChatMessage[], options: { temperature?: number; maxTokens?: number } = {}): Promise<ModelResponse> {
    const url = `${this.endpoint.replace(/\/$/, '')}/openai/deployments/${this.deployment}/chat/completions?api-version=2024-10-21`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'api-key': this.apiKey },
      body: JSON.stringify({ messages, temperature: options.temperature ?? 0.2, max_tokens: options.maxTokens ?? 1500 }),
    });
    if (!response.ok) throw new Error(`Azure OpenAI request failed: ${response.status} ${await response.text()}`);
    const json: any = await response.json();
    return {
      provider: this.name,
      model: this.deployment,
      content: json.choices?.[0]?.message?.content ?? '',
      inputTokens: json.usage?.prompt_tokens,
      outputTokens: json.usage?.completion_tokens,
      raw: json,
    };
  }
}

export class ClaudeProvider implements LlmProvider {
  readonly name = 'claude';
  constructor(private readonly apiKey: string, private readonly model: string) {}
  async chat(messages: ChatMessage[], options: { temperature?: number; maxTokens?: number } = {}): Promise<ModelResponse> {
    const system = messages.find((message) => message.role === 'system')?.content;
    const conversation = messages.filter((message) => message.role !== 'system').map((message) => ({ role: message.role === 'assistant' ? 'assistant' : 'user', content: message.content }));
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': this.apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: this.model, system, messages: conversation, temperature: options.temperature ?? 0.2, max_tokens: options.maxTokens ?? 1500 }),
    });
    if (!response.ok) throw new Error(`Claude request failed: ${response.status} ${await response.text()}`);
    const json: any = await response.json();
    return {
      provider: this.name,
      model: this.model,
      content: json.content?.map((part: any) => part.text).join('\n') ?? '',
      inputTokens: json.usage?.input_tokens,
      outputTokens: json.usage?.output_tokens,
      raw: json,
    };
  }
}

export class ModelRouter {
  constructor(private readonly providers: LlmProvider[]) {}
  provider(name?: string): LlmProvider {
    if (name) {
      const selected = this.providers.find((provider) => provider.name === name);
      if (selected) return selected;
    }
    const first = this.providers[0];
    if (!first) throw new Error('No LLM provider is configured');
    return first;
  }
}

export interface RetrievedChunk {
  documentId: string;
  chunkId: string;
  title: string;
  content: string;
  score: number;
  metadata?: Record<string, unknown>;
}

export interface Retriever {
  search(query: string, tenantId: string, limit?: number): Promise<RetrievedChunk[]>;
}

export class PromptSafetyPolicy {
  scrubForLogs(text: string): string {
    return text
      .replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN]')
      .replace(/\b\d{10,16}\b/g, '[NUMERIC_ID]')
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[EMAIL]');
  }
  assertClinicalUseAllowed(input: { role: string; purposeOfUse: string; hasPatientConsent: boolean; feature: string }): void {
    if (!['treatment', 'operations', 'payment'].includes(input.purposeOfUse)) throw new Error('Unsupported purpose of use');
    if (!input.hasPatientConsent && input.feature !== 'deidentified-analytics') throw new Error('Patient consent is required');
    if (input.feature.includes('prescription') && !['DOCTOR', 'PHARMACIST'].includes(input.role)) throw new Error('Prescription AI features require licensed roles');
  }
  outputRequiresHumanReview(feature: string): boolean {
    return ['clinical-note', 'prescription-extraction', 'risk-prediction', 'care-recommendation'].includes(feature);
  }
}

export class RagService {
  constructor(private readonly retriever: Retriever) {}
  async buildContext(query: string, tenantId: string): Promise<{ context: string; citations: RetrievedChunk[] }> {
    const citations = await this.retriever.search(query, tenantId, 8);
    const context = citations.map((chunk, index) => `[${index + 1}] ${chunk.title}\n${chunk.content}`).join('\n\n');
    return { context, citations };
  }
}

export function clinicalSystemPrompt(): string {
  return [
    'You are a clinical documentation assistant for licensed healthcare professionals.',
    'Use only provided patient context and retrieved medical knowledge.',
    'Do not invent facts, diagnoses, medications, allergies, lab values, or vitals.',
    'Every clinical recommendation must be a draft for human clinician review.',
    'Escalate urgent symptoms and uncertainty.',
  ].join(' ');
}

export function soapNotePrompt(transcript: string, context: string): ChatMessage[] {
  return [
    { role: 'system', content: clinicalSystemPrompt() },
    { role: 'user', content: `Create a structured SOAP note. Patient context and references:\n${context}\n\nTranscript:\n${transcript}` },
  ];
}

export class AgentRuntime {
  constructor(private readonly router: ModelRouter, private readonly safety = new PromptSafetyPolicy()) {}
  async runClinicalAgent(input: { tenantId: string; question: string; role: string; purposeOfUse: string; hasPatientConsent: boolean; retriever?: Retriever; provider?: string }): Promise<{ response: ModelResponse; citations: RetrievedChunk[]; auditHash: string; humanReviewRequired: boolean }> {
    this.safety.assertClinicalUseAllowed({ role: input.role, purposeOfUse: input.purposeOfUse, hasPatientConsent: input.hasPatientConsent, feature: 'clinical-note' });
    const citations = input.retriever ? await input.retriever.search(input.question, input.tenantId, 8) : [];
    const context = citations.map((chunk, idx) => `[${idx + 1}] ${chunk.title}\n${chunk.content}`).join('\n\n');
    const messages: ChatMessage[] = [
      { role: 'system', content: clinicalSystemPrompt() },
      { role: 'user', content: `Answer with citations from context.\nContext:\n${context}\n\nQuestion:\n${input.question}` },
    ];
    const response = await this.router.provider(input.provider).chat(messages);
    const auditHash = crypto.createHash('sha256').update(JSON.stringify({ messages: messages.map((m) => ({ ...m, content: this.safety.scrubForLogs(m.content) })), output: this.safety.scrubForLogs(response.content) })).digest('hex');
    return { response, citations, auditHash, humanReviewRequired: true };
  }
}
