
// ----- USER SERVICE CREATE USER DTO -----

import { IsString, IsEmail, IsOptional, ValidateNested, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

class UserPreferenceDto {
  @IsBoolean()
  email: boolean;

  @IsBoolean()
  push: boolean;
}

export class CreateUserDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  push_token?: string;

  @ValidateNested()
  @Type(() => UserPreferenceDto)
  preferences: UserPreferenceDto;

  @IsString()
  password: string;
}
