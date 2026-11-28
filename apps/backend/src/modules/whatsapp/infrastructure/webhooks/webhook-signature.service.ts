import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';

@Injectable()
export class WebhookSignatureService {
  private readonly secret: string;

  constructor(private readonly configService: ConfigService) {
    this.secret = this.configService.get<string>('OPENWA_WEBHOOK_SECRET', '');
  }

  verify(rawBody: Buffer | undefined, signature: string | undefined): void {
    if (!this.secret) {
      throw new UnauthorizedException('Segredo de webhook não configurado.');
    }

    if (!rawBody || !signature) {
      throw new UnauthorizedException('Corpo original ou assinatura ausente.');
    }

    const expectedSignature = `sha256=${createHmac('sha256', this.secret)
      .update(rawBody)
      .digest('hex')}`;

    const receivedBuffer = Buffer.from(signature, 'utf8');
    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      throw new UnauthorizedException('Assinatura do webhook inválida.');
    }
  }
}
