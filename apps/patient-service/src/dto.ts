import { IsDateString, IsEmail, IsEnum, IsNotEmpty, IsNumber, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';

export class RegisterPatientDto {
  @IsString() @IsNotEmpty() firstName!: string;
  @IsOptional() @IsString() middleName?: string;
  @IsString() @IsNotEmpty() lastName!: string;
  @IsDateString() dateOfBirth!: string;
  @IsEnum(['MALE','FEMALE','OTHER','UNKNOWN']) gender!: 'MALE' | 'FEMALE' | 'OTHER' | 'UNKNOWN';
  @IsOptional() @IsUUID() facilityId?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsObject() address?: Record<string, unknown>;
  @IsOptional() @IsString() preferredLanguage?: string;
}
export class UpdatePatientDto extends RegisterPatientDto {}
export class AddVitalDto { @IsString() type!: string; @IsOptional() @IsNumber() value?: number; @IsOptional() @IsString() unit?: string; @IsOptional() @IsObject() components?: Record<string, unknown>; @IsOptional() @IsUUID() encounterId?: string; }
export class AddAllergyDto { @IsString() allergen!: string; @IsString() reaction!: string; @IsString() severity!: string; @IsOptional() @IsString() status?: string; }
export class AddHistoryDto { @IsString() condition!: string; @IsOptional() @IsDateString() onsetDate?: string; @IsOptional() @IsDateString() resolvedDate?: string; @IsOptional() @IsString() notes?: string; }
export class AddEmergencyContactDto { @IsString() name!: string; @IsString() relationship!: string; @IsString() phone!: string; @IsOptional() @IsEmail() email?: string; }
