import { IsEmail, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
export class CreateUserDto { @IsEmail() email!: string; @IsString() firstName!: string; @IsString() lastName!: string; @IsOptional() @IsString() phone?: string; @IsOptional() @IsString() password?: string; }
export class LoginDto { @IsEmail() email!: string; @IsString() password!: string; }
export class AssignRoleDto { @IsUUID() roleId!: string; @IsOptional() @IsUUID() facilityId?: string; }
export class CreateRoleDto { @IsString() name!: string; @IsString() label!: string; }
export class VerifyMfaDto { @IsUUID() deviceId!: string; @IsString() code!: string; }
export class SsoConnectionDto { @IsString() provider!: string; @IsString() protocol!: string; @IsString() issuer!: string; @IsString() clientId!: string; @IsOptional() metadata?: Record<string, unknown>; }
