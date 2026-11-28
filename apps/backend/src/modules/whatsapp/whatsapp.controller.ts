import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';

import { WhatsAppSessionService } from './application/services/whatsapp-session.service.js';

import { OpenWAWebhookService } from './infrastructure/webhooks/openwa-webhook.service.js';

import { CreateWhatsAppSessionDto } from './dto/create-whatsapp-session.dto.js';
import { SendTextMessageDto } from './dto/send-text-message.dto.js';
import { CreateOpenWAWebhookDto } from './dto/create-openwa-webhook.dto.js';
import { UpdateOpenWAWebhookDto } from './dto/update-openwa-webhook.dto.js';

@Controller('whatsapp')
export class WhatsAppController {
  constructor(
    private readonly whatsappSessionService: WhatsAppSessionService,
    private readonly openWAWebhookService: OpenWAWebhookService,
  ) {}

  @Get('sessions')
  async getSessions() {
    return this.whatsappSessionService.getSessions();
  }

  @Post('sessions')
  async createSession(@Body() dto: CreateWhatsAppSessionDto) {
    return this.whatsappSessionService.createSession(dto);
  }

  @Post('sessions/:sessionId/connect')
  async connectSession(@Param('sessionId') sessionId: string) {
    await this.whatsappSessionService.connectSession(sessionId);

    return {
      success: true,
      message: 'Solicitação de conexão enviada.',
      sessionId,
    };
  }

  @Post('sessions/:sessionId/disconnect')
  async disconnectSession(@Param('sessionId') sessionId: string) {
    await this.whatsappSessionService.disconnectSession(sessionId);

    return {
      success: true,
      message: 'Sessão desconectada.',
      sessionId,
    };
  }

  @Post('messages/send-text')
  async sendTextMessage(@Body() dto: SendTextMessageDto) {
    return this.whatsappSessionService.sendTextMessage(dto);
  }

  @Post('sessions/:sessionId/webhooks')
  async createWebhook(
    @Param('sessionId') sessionId: string,
    @Body() dto: CreateOpenWAWebhookDto,
  ) {
    return this.openWAWebhookService.create(sessionId, dto);
  }

  @Get('sessions/:sessionId/webhooks')
  async listWebhooks(
    @Param('sessionId') sessionId: string,
  ) {
    return this.openWAWebhookService.list(sessionId);
  }

  @Get('sessions/:sessionId/webhooks/:webhookId')
  async getWebhook(
    @Param('sessionId') sessionId: string,
    @Param('webhookId') webhookId: string,
  ) {
    return this.openWAWebhookService.get(sessionId, webhookId);
  }

  @Put('sessions/:sessionId/webhooks/:webhookId')
  async updateWebhook(
    @Param('sessionId') sessionId: string,
    @Param('webhookId') webhookId: string,
    @Body() dto: UpdateOpenWAWebhookDto,
  ) {
    return this.openWAWebhookService.update(
      sessionId,
      webhookId,
      dto,
    );
  }

  @Post('sessions/:sessionId/webhooks/:webhookId/test')
  async testWebhook(
    @Param('sessionId') sessionId: string,
    @Param('webhookId') webhookId: string,
  ) {
    return this.openWAWebhookService.test(
      sessionId,
      webhookId,
    );
  }

  @Delete('sessions/:sessionId/webhooks/:webhookId')
  async deleteWebhook(
    @Param('sessionId') sessionId: string,
    @Param('webhookId') webhookId: string,
  ) {
    return this.openWAWebhookService.delete(
      sessionId,
      webhookId,
    );
  }
}