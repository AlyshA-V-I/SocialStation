import { Injectable } from '@nestjs/common';

import {
  OpenWAClient,
  OpenWAHttpError,
} from '../../clients/openwa.client.js';

import type { WhatsAppGateway } from '../../../domain/interfaces/whatsapp-gateway.interface.js';

import type {
  WhatsAppSession,
  WhatsAppTextMessage,
  WhatsAppSendResult,
  WhatsAppCreateSession,
} from '../../../domain/types/whatsapp-gateway.types.js';

interface OpenWASession {
  id: string;
  name: string;
  status: string;
  phone?: string | null;
  phoneNumber?: string | null;
  connectedAt?: string | null;
}

interface OpenWASendResponse {
  messageId?: unknown;
  timestamp?: unknown;
}

@Injectable()
export class OpenWAGateway implements WhatsAppGateway {
  constructor(private readonly client: OpenWAClient) {}

  async createSession(
    session: WhatsAppCreateSession,
  ): Promise<WhatsAppSession> {
    const response = await this.client.request<unknown>('/sessions', {
      method: 'POST',
      body: JSON.stringify({
        name: session.name,
      }),
    });

    return this.mapSession(response);
  }

  async getSessions(): Promise<WhatsAppSession[]> {
    const response = await this.client.request<unknown>('/sessions');

    let sessions: unknown[];

    if (Array.isArray(response)) {
      sessions = response;
    } else if (
      this.isRecord(response) &&
      Array.isArray(response.data)
    ) {
      sessions = response.data;
    } else {
      throw new Error(
        'Resposta inválida do OpenWA: lista de sessões ausente ou inválida.',
      );
    }

    return sessions.map((session) => this.mapSession(session));
  }

  async getSession(sessionId: string): Promise<WhatsAppSession | null> {
    try {
      const session = await this.client.request<unknown>(
        `/sessions/${encodeURIComponent(sessionId)}`,
      );

      return this.mapSession(session);
    } catch (error) {
      if (error instanceof OpenWAHttpError && error.getStatus() === 404) {
        return null;
      }

      throw error;
    }
  }

  async connectSession(sessionId: string): Promise<void> {
    await this.client.request(
      `/sessions/${encodeURIComponent(sessionId)}/start`,
      {
        method: 'POST',
      },
    );
  }

  async disconnectSession(sessionId: string): Promise<void> {
    await this.client.request(
      `/sessions/${encodeURIComponent(sessionId)}/stop`,
      {
        method: 'POST',
      },
    );
  }

  async sendTextMessage(
    message: WhatsAppTextMessage,
  ): Promise<WhatsAppSendResult> {
    const response = await this.client.request<OpenWASendResponse>(
      `/sessions/${encodeURIComponent(message.sessionId)}/messages/send-text`,
      {
        method: 'POST',
        body: JSON.stringify({
          chatId: `${message.to}@c.us`,
          text: message.text,
        }),
      },
    );

    if (
      !this.isRecord(response) ||
      typeof response.messageId !== 'string' ||
      response.messageId.trim().length === 0
    ) {
      throw new Error(
        'Resposta inválida do OpenWA: identificador da mensagem ausente.',
      );
    }

    const messageId = response.messageId.trim();

    let timestamp: Date;

    if (
      typeof response.timestamp === 'number' &&
      Number.isFinite(response.timestamp)
    ) {
      timestamp = new Date(response.timestamp * 1000);
    } else if (typeof response.timestamp === 'string') {
      timestamp = new Date(response.timestamp);
    } else {
      throw new Error(
        'Resposta inválida do OpenWA: timestamp ausente ou inválido.',
      );
    }

    if (Number.isNaN(timestamp.getTime())) {
      throw new Error(
        'Resposta inválida do OpenWA: timestamp ausente ou inválido.',
      );
    }

    return {
      success: true,
      messageId,
      timestamp: timestamp.toISOString(),
    };
  }

  private mapSession(value: unknown): WhatsAppSession {
    const session = this.validateSession(value);

    return {
      id: session.id,
      name: session.name,
      status: this.mapStatus(session.status),
      phoneNumber: session.phone ?? session.phoneNumber ?? undefined,
      connectedAt: session.connectedAt ?? undefined,
    };
  }

  private validateSession(value: unknown): OpenWASession {
    if (!this.isRecord(value)) {
      throw new Error(
        'Resposta inválida do OpenWA: sessão deve ser um objeto.',
      );
    }

    if (
      typeof value.id !== 'string' ||
      value.id.trim().length === 0
    ) {
      throw new Error(
        'Resposta inválida do OpenWA: identificador da sessão ausente ou inválido.',
      );
    }

    if (
      typeof value.name !== 'string' ||
      value.name.trim().length === 0
    ) {
      throw new Error(
        'Resposta inválida do OpenWA: nome da sessão ausente ou inválido.',
      );
    }

    if (
      typeof value.status !== 'string' ||
      value.status.trim().length === 0
    ) {
      throw new Error(
        'Resposta inválida do OpenWA: estado da sessão ausente ou inválido.',
      );
    }

    for (const field of ['phone', 'phoneNumber', 'connectedAt'] as const) {
      const fieldValue = value[field];

      if (
        fieldValue !== undefined &&
        fieldValue !== null &&
        typeof fieldValue !== 'string'
      ) {
        throw new Error(
          `Resposta inválida do OpenWA: campo ${field} deve ser texto.`,
        );
      }
    }

    return {
      id: value.id,
      name: value.name,
      status: value.status,
      phone: value.phone as string | null | undefined,
      phoneNumber: value.phoneNumber as string | null | undefined,
      connectedAt: value.connectedAt as string | null | undefined,
    };
  }

  private mapStatus(status: string): WhatsAppSession['status'] {
    switch (status.trim().toLowerCase()) {
      case 'ready':
      case 'connected':
        return 'connected';

      case 'initializing':
      case 'starting':
      case 'connecting':
      case 'authenticating':
        return 'connecting';

      case 'qr':
      case 'qr_ready':
      case 'qr_required':
        return 'qr_required';

      case 'created':
      case 'disconnected':
      case 'stopped':
        return 'disconnected';

      case 'action_required':
        return 'action_required';

      case 'failed':
      case 'error':
        return 'error';

      default:
        return 'error';
    }
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return (
      typeof value === 'object' &&
      value !== null &&
      !Array.isArray(value)
    );
  }
}