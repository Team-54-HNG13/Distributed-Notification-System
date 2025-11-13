// ----- USER SERVICE CREATE USER DTO -----

import {
  IsString,
  IsEmail,
  IsOptional,
  ValidateNested,
  IsBoolean,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

class UserPreferenceDto {
  @ApiProperty({
    type: Boolean,
    description: 'Whether the user wants email notifications',
  })
  @IsBoolean()
  email: boolean;

  @ApiProperty({
    type: Boolean,
    description: 'Whether the user wants push notifications',
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  push?: boolean;
}

export class CreateUserDto {
  @ApiProperty({ description: 'Name of the user' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'User email address' })
  @IsEmail()
  email: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  push_token?: string[];

  @ApiProperty({
    type: UserPreferenceDto,
    description: 'User notification preferences',
    example: {
      email: 'boolean',
      push: 'boolean (optional)',
    },
  })
  @ValidateNested()
  @Type(() => UserPreferenceDto)
  preferences: UserPreferenceDto;

  @ApiProperty({ description: 'User password' })
  @IsString()
  password: string;
}
