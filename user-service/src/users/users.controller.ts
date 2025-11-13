import { Controller, Post, Patch, Body, Param, Get, Req } from '@nestjs/common';
import { CreateUserDto } from '../users/dtos/create_user_dto';
import {
  UpdateUserDto,
  UpdateUserParamsDto,
} from '../users/dtos/update_user_dto';
// import { NotificationStatusDto } from './dtos/notification_status_dto';
import { UsersService } from './users.service';
import { User } from './entities/users_entity';
import { LoginUserDto } from './dtos/login_dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt_auth_guard';
import { ApiParam, ApiResponse } from '@nestjs/swagger';
import type { AuthenticatedRequest, ApiResponses } from 'src/shared/types';
import { HttpStatus, HttpCode } from '@nestjs/common';

@Controller('api/v1')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'User registered successfully',
    schema: {
      example: {
        success: true,
        statusCode: 201,
        message: 'User created successfully',
        data: {
          user_id: 'uuid',
          name: 'john doe',
          email: 'user@example.com',
        },
        meta: {},
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request, user already exist',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @Post('user/register')
  async createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<ApiResponses<User>> {
    return this.usersService.createUser(createUserDto);
  }

  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Login successful',
    schema: {
      example: {
        success: true,
        statusCode: 200,
        message: 'Login successful',
        data: {
          access_token: 'jwt_token',
          user_id: 'uuid',
        },
        meta: {},
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      example: {
        success: false,
        statusCode: 404,
        message: 'User not found',
        error: 'Not Found',
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid credentials',
    schema: {
      example: {
        success: false,
        statusCode: 401,
        message: 'Invalid credentials',
        error: 'Unauthorized',
      },
    },
  })
  @Post('user/login')
  async login(
    @Body() loginUserDto: LoginUserDto,
  ): Promise<ApiResponses<LoginUserDto>> {
    return this.usersService.login(loginUserDto);
  }

  @ApiBearerAuth()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of users retrieved successfully',
    schema: {
      example: {
        success: true,
        statusCode: 200,
        message: 'Users fetched',
        data: [
          {
            user_id: 'uuid',
            name: 'John Doe',
            email: 'john@example.com',
            push_token: [null],
            preferences: {
              email: true,
              push: false,
            },
          },
          {
            user_id: 'uuid',
            name: 'Jane Doe',
            email: 'jane@example.com',
            push_token: ['123eedfg1'],
            preferences: {
              email: true,
            },
          },
        ],
        meta: {
          total: 2,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'internal server error',
    schema: {
      example: {
        success: false,
        statusCode: 500,
        message: 'Internal server error',
      },
    },
  })
  @UseGuards(JwtAuthGuard)
  @Get('users')
  async getAllUsers(): Promise<ApiResponses<User[]>> {
    return this.usersService.getAllUsers();
  }

  @ApiBearerAuth()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'A single users data retrieved successfully',
    schema: {
      example: {
        success: true,
        statusCode: 200,
        message: 'Users fetched',
        data: [
          {
            user_id: 'uuid',
            name: 'John Doe',
            email: 'john@example.com',
            push_token: ['122ddeffffg'],
            preferences: {
              email: true,
            },
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'bad request',
    schema: {
      example: {
        success: false,
        statusCode: 400,
        message: 'Bad request',
      },
    },
  })
  @UseGuards(JwtAuthGuard)
  @Get('user/:id')
  @ApiParam({
    name: 'id',
    type: String,
    example: 'e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92',
    description: 'User ID',
  })
  async getUserById(
    @Param() params: UpdateUserParamsDto,
  ): Promise<ApiResponses<User>> {
    return this.usersService.getUserById(params.id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('user/email/:email')
  @ApiParam({
    name: 'email',
    type: String,
    example: 'hng.tech@gmail.com',
    description: 'User Email',
  })
  async getUserByEmail(
    @Param('email') email: string,
  ): Promise<ApiResponses<User>> {
    return this.usersService.getUserByEmail(email);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiParam({
    name: 'userId',
    type: String,
    example: 'e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92',
    description: 'User ID',
  })
  @Get('user/:userId/push_tokens')
  async getUserTokens(@Param('userId') userId: string): Promise<string[]> {
    return this.usersService.getuserTokens(userId);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiParam({
    name: 'userId',
    type: String,
    example: 'e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92',
    description: 'User ID',
  })
  @Get('user/:userId/preferences')
  async getUserPreferences(
    @Param('userId') userId: string,
  ): Promise<{ email: boolean; push: boolean }> {
    return this.usersService.getUserPreferences(userId);
  }

  @ApiBearerAuth()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'User updated successfully',
    schema: {
      example: {
        success: true,
        statusCode: 200,
        message: 'User updated',
        data: {
          user_id: 'uuid',
          name: 'Updated Name',
          email: 'updated@example.com',
          push_token: ['122ggfgh4'],
          preferences: {
            email: true,
          },
        },
        meta: {},
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'User not found',
        error: 'Not Found',
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid update payload',
  })
  @UseGuards(JwtAuthGuard)
  @Patch('user/preferences/:id')
  @ApiParam({
    name: 'id',
    type: String,
    example: 'e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92',
    description: 'User ID',
  })
  async updateUser(
    @Param() params: UpdateUserParamsDto,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<ApiResponses<User>> {
    return this.usersService.updateUser(params.id, updateUserDto);
  }

  // @ApiBearerAuth()
  // @UseGuards(JwtAuthGuard)
  // @Patch('users/:id/notification-status')
  // async updateNotificationStatus(
  //     @Param() params: UpdateUserParamsDto,
  //     @Body() notificationStatusDto: NotificationStatusDto,
  // ): Promise<ApiResponse<User>> {
  //     return this.usersService.updateNotificationStatus(params.id, notificationStatusDto);
  // };

  // @ApiBearerAuth()
  // @ApiResponse({
  // status: HttpStatus.OK,
  // description: 'User logged out successfully',
  // schema: {
  //     example: {
  //     success: true,
  //     message: 'Logout successful',
  //     data: null,
  //     meta: {},
  //     },
  // },
  // })
  // @ApiResponse({
  // status: HttpStatus.UNAUTHORIZED,
  // description: 'Invalid or missing JWT token',
  // schema: {
  //     example: {
  //     statusCode: 401,
  //     message: 'Unauthorized',
  //     },
  // },
  // })
  // @ApiResponse({
  // status: HttpStatus.INTERNAL_SERVER_ERROR,
  // description: 'Unexpected error during logout',
  // })
  // @Post('user/logout')
  // @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  // async logout(@Req() req: AuthenticatedRequest): Promise<ApiResponses<null>> {
  // const userId = req.user.userId;
  // return this.usersService.logout(userId);
  // };
}
