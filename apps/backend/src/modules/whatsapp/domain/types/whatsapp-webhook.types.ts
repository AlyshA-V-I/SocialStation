/**
 * Eventos documentados pelo OpenWA.
 *
 * A disponibilidade de alguns eventos depende do mecanismo
 * utilizado pelo gateway (Baileys ou whatsapp-web.js).
 */
export const OPENWA_WEBHOOK_EVENTS = [
  'message.received',
  'message.sent',
  'message.ack',
  'message.receipt',
  'message.failed',
  'message.revoked',
  'message.edited',
  'message.reaction',
  'status.received',
  'session.qr',
  'session.authenticated',
  'session.disconnected',
  'session.status',
  'session.reconnect_loop',
  'session.restriction',
  'group.join',
  'group.leave',
  'group.update',
  'group.join_request',
  'event.response',
  'poll.vote',
  'presence.update',
  'call.received',
  'call.accepted',
  'call.rejected',
  'call.missed',
] as const;

export type OpenWAWebhookEvent =
  (typeof OPENWA_WEBHOOK_EVENTS)[number];

/**
 * Dados de mídia eventualmente presentes em mensagens.
 */
export interface OpenWAWebhookMedia {
  mimetype?: string;
  filename?: string;
  data?: string;
  omitted?: boolean;
  sizeBytes?: number;
}

/**
 * Estrutura comum dos dados de eventos de mensagem.
 *
 * Os campos são opcionais porque variam conforme o evento,
 * o tipo de mensagem e o mecanismo do OpenWA.
 */
export interface OpenWAWebhookMessageData {
  id?: string;
  messageId?: string;
  from?: string;
  to?: string;
  chatId?: string;
  body?: string;
  type?: string;
  timestamp?: number;
  fromMe?: boolean;
  isGroup?: boolean;
  kind?: string;
  author?: string;
  participant?: string;
  senderId?: string;
  hasMedia?: boolean;
  media?: OpenWAWebhookMedia;
  isForwarded?: boolean;
  forwardingScore?: number;

  [key: string]: unknown;
}

/**
 * Envelope padrão de entrega de webhook do OpenWA.
 */
export interface OpenWAWebhookDelivery<
  TData extends Record<string, unknown> = Record<string, unknown>,
> {
  event: string;
  timestamp: string;
  sessionId: string;
  idempotencyKey: string;
  deliveryId: string;
  data: TData;
}

/**
 * Entrega de evento relacionado a mensagens.
 */
export type OpenWAWebhookMessageDelivery =
  OpenWAWebhookDelivery<OpenWAWebhookMessageData>;