export type WhatsAppConnectionStatus =
  'connected' | 'disconnected' | 'connecting' | 'qr_required' | 'action_required' | 'error';

export interface WhatsAppCreateSession {
  name: string;
}

export interface WhatsAppSession {
  id: string;
  name: string;
  status: WhatsAppConnectionStatus;
  phoneNumber?: string;
  connectedAt?: string;
}

export interface WhatsAppTextMessage {
  sessionId: string;
  to: string;
  text: string;
}

export interface WhatsAppSendResult {
  success: boolean;
  messageId: string;
  timestamp: string;
  error?: string;
}
