import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class SendTextMessageDto {
  @IsString()
  @IsNotEmpty({ message: 'O ID da sessão é obrigatório.' })
  sessionId!: string;

  @IsString()
  @IsNotEmpty({ message: 'O destinatário é obrigatório.' })
  @Matches(/^[1-9]\d{7,14}$/, {
    message: 'O destinatário deve ser um telefone internacional com DDI, contendo de 8 a 15 dígitos.',
  })
  to!: string;

  @IsString()
  @IsNotEmpty({ message: 'A mensagem não pode estar vazia.' })
  @MaxLength(4096, {
    message: 'A mensagem não pode ultrapassar 4096 caracteres.',
  })
  text!: string;
}