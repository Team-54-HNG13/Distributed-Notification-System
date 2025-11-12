
import { IsString, IsEmail, IsOptional} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class LoginUserDto {

  @ApiProperty({  description: 'User email address' })
  @IsEmail()
  email: string;


  @ApiProperty({ description: 'User password' })
  @IsString()
  password: string;

  // @ApiProperty({  required: false })
  // @IsOptional()
  // @IsString()
  // push_token?: string[];
}
