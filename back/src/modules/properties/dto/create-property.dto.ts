import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  IsOptional,
  IsInt,
  IsUUID,
  Min,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  PropertyCurrency,
  PropertyOperation,
  PropertyStatus,
  PropertyType,
} from '../../../common/enums';

export class CreatePropertyDto {
  @IsString()
  @IsNotEmpty({ message: 'El título de la propiedad es obligatorio.' })
  @MinLength(5, { message: 'El título debe tener al menos 5 caracteres.' })
  @MaxLength(160, { message: 'El título no puede superar los 160 caracteres.' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'La descripción de la propiedad es obligatoria.' })
  @MinLength(15, {
    message: 'La descripción debe tener al menos 15 caracteres.',
  })
  description: string;

  @IsEnum(PropertyOperation, {
    message: 'La operación debe ser SALE (Venta) o RENT (Arriendo).',
  })
  operation: PropertyOperation;

  @IsEnum(PropertyType, {
    message:
      'El tipo debe ser HOUSE, APARTMENT, LAND, LOT o COMMERCIAL.',
  })
  type: PropertyType;

  @IsOptional()
  @IsEnum(PropertyCurrency, {
    message: 'La moneda debe ser CLP o UF.',
  })
  currency?: PropertyCurrency;

  @Type(() => Number)
  @IsNumber({}, { message: 'El precio debe ser un número válido.' })
  @Min(1, { message: 'El precio debe ser mayor a 0.' })
  price: number;

  @IsOptional()
  @IsEnum(PropertyStatus, {
    message:
      'El estado debe ser AVAILABLE, RESERVED, SOLD o RENTED.',
  })
  status?: PropertyStatus;

  @IsString()
  @IsNotEmpty({ message: 'La región es obligatoria.' })
  @MaxLength(100)
  region: string;

  @IsString()
  @IsNotEmpty({ message: 'La comuna es obligatoria.' })
  @MaxLength(100)
  commune: string;

  @IsString()
  @IsNotEmpty({ message: 'La dirección es obligatoria.' })
  @MaxLength(200)
  address: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'La latitud debe ser un número válido.' })
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'La longitud debe ser un número válido.' })
  longitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Los dormitorios deben ser un número entero.' })
  @Min(0)
  bedrooms?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Los baños deben ser un número entero.' })
  @Min(0)
  bathrooms?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Los estacionamientos deben ser un número entero.' })
  @Min(0)
  parkingSpaces?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Los m² construidos deben ser un número válido.' })
  @Min(0)
  builtArea?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Los m² totales deben ser un número válido.' })
  @Min(0)
  totalArea?: number;

  @IsOptional()
  @IsUUID('4', { message: 'El ID del corredor asignado no es válido.' })
  agentId?: string;
}
