import type {
  WhatsAppSession,
  WhatsAppTextMessage,
  WhatsAppSendResult,
  WhatsAppCreateSession,
} from '../types/whatsapp-gateway.types.js';

export interface WhatsAppGateway {
  createSession(session: WhatsAppCreateSession): Promise<WhatsAppSession>;

  getSessions(): Promise<WhatsAppSession[]>;

  getSession(sessionId: string): Promise<WhatsAppSession | null>;

  connectSession(sessionId: string): Promise<void>;

  disconnectSession(sessionId: string): Promise<void>;

  sendTextMessage(message: WhatsAppTextMessage): Promise<WhatsAppSendResult>;
}
