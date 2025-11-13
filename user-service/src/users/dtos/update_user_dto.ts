// -----  UPDATE USER SSERVICE DTO -----

import {
  IsOptional,
  IsString,
  ValidateNested,
  IsBoolean,
  IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class UserPreferenceDto {
  @ApiProperty({ description: 'Whether the user wants email notifications' })
  @IsOptional()
  @IsBoolean()
  email?: boolean;

  @ApiProperty({ description: 'Whether the user wants push notifications' })
  @IsOptional()
  @IsBoolean()
  push?: boolean;
}

export class UpdateUserDto {
  @ApiProperty({ required: true })
  @IsOptional()
  @IsString({ each: true })
  push_token?: string[];

  @ApiProperty({
    type: UserPreferenceDto,
    description: 'User notification preferences',
    example: {
      email: 'boolean',
      push: 'boolean (optional)',
    },
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => UserPreferenceDto)
  preferences?: UserPreferenceDto;
}

export class UpdateUserParamsDto {
  @IsUUID()
  id: string;
}
