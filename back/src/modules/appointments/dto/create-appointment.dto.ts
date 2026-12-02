import {
  IsUUID,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsIn,
  Matches,
  MaxLength,
} from 'class-validator';

export const VALID_TIME_SLOTS = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 13:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
  '18:00 - 19:00',
] as const;

export class CreateAppointmentDto {
  @IsUUID('4', { message: 'El ID de la propiedad no es válido.' })
  propertyId: string;

  @IsString()
  @IsNotEmpty({ message: 'La fecha de la visita es obligatoria.' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'La fecha debe tener formato YYYY-MM-DD.',
  })
  scheduledDate: string;

  @IsString()
  @IsIn(VALID_TIME_SLOTS, {
    message: 'El bloque horario seleccionado no es válido.',
  })
  timeSlot: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, {
    message: 'Las notas no pueden superar los 500 caracteres.',
  })
  clientNotes?: string;
}
