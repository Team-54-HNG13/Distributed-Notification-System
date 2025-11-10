import { Controller, Post, Patch, Body, Param, Get } from '@nestjs/common';
import { CreateUserDto } from '../users/dtos/create_user_dto';
import { UpdateUserDto } from '../users/dtos/update_user_dto';
import { NotificationStatusDto } from './dtos/notification_status_dto';
import { UsersService, ApiResponse } from './users.service';
import { User } from './entities/users.entity';
import { LoginUserDto } from './dtos/login_dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt_auth_guard';



@Controller('api/v1')
export class UsersController {
    constructor(private readonly usersService: UsersService) { };

    @Post('users/register')
    async createUser(@Body() createUserDto: CreateUserDto): Promise<ApiResponse<User>> {
        return this.usersService.createUser(createUserDto);
    };

    @Post('users/login')
    async login(@Body() loginUserDto: LoginUserDto): Promise<ApiResponse<any>> {
        return this.usersService.login(loginUserDto);
    };
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get('users')
    async getAllUsers(): Promise<ApiResponse<User[]>> {
        return this.usersService.getAllUsers();
    };
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get('users/:id')
    async getUserById(@Param('id') id: string): Promise<ApiResponse<User>> {
        return this.usersService.getUserById(id);
    };


    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Patch('users/:id')
    async updateUser(
        @Param('id') id: string,
        @Body() updateUserDto: UpdateUserDto,
    ): Promise<ApiResponse<User>> {
        return this.usersService.updateUser(id, updateUserDto);
    };

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Patch('users/:id/notification-status')
    async updateNotificationStatus(
        @Param('id') id: string,
        @Body() notificationStatusDto: NotificationStatusDto,
    ): Promise<ApiResponse<User>> {
        return this.usersService.updateNotificationStatus(id, notificationStatusDto);
    };




}
