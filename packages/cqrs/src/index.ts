export interface Command<TResult = unknown> { readonly type: string; }
export interface Query<TResult = unknown> { readonly type: string; }
export interface IntegrationEvent<TPayload = unknown> {
  readonly type: string;
  readonly tenantId: string;
  readonly payload: TPayload;
  readonly occurredAt: Date;
}

export type CommandHandler<T extends Command<TResult>, TResult> = (command: T) => Promise<TResult>;
export type QueryHandler<T extends Query<TResult>, TResult> = (query: T) => Promise<TResult>;
export type EventHandler<T extends IntegrationEvent> = (event: T) => Promise<void>;

export class InMemoryCommandBus {
  private readonly handlers = new Map<string, CommandHandler<any, any>>();
  register<T extends Command<TResult>, TResult>(type: string, handler: CommandHandler<T, TResult>): void {
    this.handlers.set(type, handler);
  }
  async execute<T extends Command<TResult>, TResult>(command: T): Promise<TResult> {
    const handler = this.handlers.get(command.type);
    if (!handler) throw new Error(`No command handler registered for ${command.type}`);
    return handler(command);
  }
}

export class InMemoryQueryBus {
  private readonly handlers = new Map<string, QueryHandler<any, any>>();
  register<T extends Query<TResult>, TResult>(type: string, handler: QueryHandler<T, TResult>): void {
    this.handlers.set(type, handler);
  }
  async execute<T extends Query<TResult>, TResult>(query: T): Promise<TResult> {
    const handler = this.handlers.get(query.type);
    if (!handler) throw new Error(`No query handler registered for ${query.type}`);
    return handler(query);
  }
}

export class InMemoryEventBus {
  private readonly handlers = new Map<string, EventHandler<any>[]>();
  on<T extends IntegrationEvent>(type: string, handler: EventHandler<T>): void {
    this.handlers.set(type, [...(this.handlers.get(type) ?? []), handler]);
  }
  async publish<T extends IntegrationEvent>(event: T): Promise<void> {
    await Promise.all((this.handlers.get(event.type) ?? []).map((handler) => handler(event)));
  }
}
