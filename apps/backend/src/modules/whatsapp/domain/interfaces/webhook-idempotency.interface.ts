export type WebhookIdempotencyStatus =
  | 'claimed'
  | 'already_processing'
  | 'already_processed';

export interface WebhookIdempotencyEvent {
  idempotencyKey: string;
  deliveryId: string;
  sessionId: string;
  event: string;
  payload: Record<string, unknown>;
}

export interface WebhookIdempotencyInterface {
  /**
   * Persiste o evento e tenta reservá-lo atomicamente.
   */
  claim(
    event: WebhookIdempotencyEvent,
  ): Promise<WebhookIdempotencyStatus>;

  /**
   * Marca o evento como processado com sucesso.
   */
  markProcessed(idempotencyKey: string): Promise<void>;

  /**
   * Registra a falha e permite uma tentativa posterior.
   */
  release(idempotencyKey: string): Promise<void>;
}