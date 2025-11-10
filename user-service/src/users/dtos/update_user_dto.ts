

// -----  UPDATE USER SSERVICE DTO -----

import { IsOptional, IsString, ValidateNested, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

class UserPreferenceDto {
  @IsOptional()
  @IsBoolean()
  email?: boolean;

  @IsOptional()
  @IsBoolean()
  push?: boolean;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  push_token?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => UserPreferenceDto)
  preferences?: UserPreferenceDto;
}
