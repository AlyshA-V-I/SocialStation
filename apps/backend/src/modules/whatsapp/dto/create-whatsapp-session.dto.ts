import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateWhatsAppSessionDto {
  @IsString({ message: 'O nome da sessão deve ser um texto.' })
  @IsNotEmpty({ message: 'O nome da sessão é obrigatório.' })
  @MinLength(3, {
    message: 'O nome da sessão deve ter pelo menos 3 caracteres.',
  })
  @MaxLength(50, {
    message: 'O nome da sessão não pode ultrapassar 50 caracteres.',
  })
  @Matches(/^[a-zA-Z0-9-]+$/, {
    message: 'O nome da sessão aceita somente letras, números e hífens.',
  })
  name!: string;
}
