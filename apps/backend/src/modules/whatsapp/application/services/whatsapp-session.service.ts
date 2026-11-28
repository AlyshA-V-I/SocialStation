import { Injectable } from '@nestjs/common';

import { CreateSessionUseCase } from '../use-cases/create-session.use-case.js';
import { GetSessionsUseCase } from '../use-cases/get-sessions.use-case.js';
import { ConnectSessionUseCase } from '../use-cases/connect-session.use-case.js';
import { DisconnectSessionUseCase } from '../use-cases/disconnect-session.use-case.js';
import { SendTextMessageUseCase } from '../use-cases/send-text-message.use-case.js';

import type {
  WhatsAppCreateSession,
  WhatsAppSession,
  WhatsAppTextMessage,
  WhatsAppSendResult,
} from '../../domain/types/whatsapp-gateway.types.js';

@Injectable()
export class WhatsAppSessionService {
  constructor(
    private readonly createSessionUseCase: CreateSessionUseCase,
    private readonly getSessionsUseCase: GetSessionsUseCase,
    private readonly connectSessionUseCase: ConnectSessionUseCase,
    private readonly disconnectSessionUseCase: DisconnectSessionUseCase,
    private readonly sendTextMessageUseCase: SendTextMessageUseCase,
  ) {}

  async createSession(
    session: WhatsAppCreateSession,
  ): Promise<WhatsAppSession> {
    return this.createSessionUseCase.execute(session);
  }

  async getSessions(): Promise<WhatsAppSession[]> {
    return this.getSessionsUseCase.execute();
  }

  async connectSession(sessionId: string): Promise<void> {
    return this.connectSessionUseCase.execute(sessionId);
  }

  async disconnectSession(sessionId: string): Promise<void> {
    return this.disconnectSessionUseCase.execute(sessionId);
  }

  async sendTextMessage(
    message: WhatsAppTextMessage,
  ): Promise<WhatsAppSendResult> {
    return this.sendTextMessageUseCase.execute(message);
  }
}
