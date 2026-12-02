import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { AppointmentStatus } from '../../../common/enums';

export class UpdateAppointmentStatusDto {
  @IsEnum(AppointmentStatus, {
    message:
      'El estado debe ser PENDING, CONFIRMED, COMPLETED o CANCELLED.',
  })
  status: AppointmentStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500, {
    message: 'Las notas del corredor no pueden superar los 500 caracteres.',
  })
  agentNotes?: string;
}
