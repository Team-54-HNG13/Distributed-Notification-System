// ------ USER SERVICE -------

import {
  Injectable,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcryptjs from 'bcryptjs';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';

import { User } from './entities/users_entity';
import { CreateUserDto } from './dtos/create_user_dto';
import { LoginUserDto } from './dtos/login_dto';
import { UpdateUserDto } from './dtos/update_user_dto';
import type { JwtPayload, ApiResponses } from 'src/shared/types';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async createUser(createUserDto: CreateUserDto): Promise<ApiResponses<User>> {
    const ecistingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });
    if (ecistingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    const hashedPassword = await bcryptjs.hash(createUserDto.password, 10);

    const newUser = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    const savedUser = await this.userRepository.save(newUser);
    delete savedUser.password;

    return {
      success: true,
      data: savedUser,
      message: 'User created successfully',
      meta: {},
    };
  }

  async login(loginUserDto: LoginUserDto): Promise<ApiResponses<any>> {
    const user = await this.userRepository.findOne({
      where: { email: loginUserDto.email },
    });
    if (!user) throw new NotFoundException('User not found');

    if (!user.password) throw new UnauthorizedException('Invalid credentials');
    const isPasswordValid = await bcryptjs.compare(
      loginUserDto.password,
      user.password,
    );
    if (!isPasswordValid)
      throw new UnauthorizedException('Invalid credentials');

    const payload: JwtPayload = { sub: user.id, email: user.email };
    const access_token = this.jwtService.sign(payload);

    return {
      success: true,
      data: { access_token, user_id: user.id },
      message: 'Login successful',
      meta: {},
    };
  }

  async updateUser(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<ApiResponses<User>> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    Object.assign(user, updateUserDto);
    const updatedUser = await this.userRepository.save(user);

    delete updatedUser.password;

    return {
      success: true,
      data: updatedUser,
      message: 'User updated successfully',
      meta: {},
    };
  }

  //Update notification delivery status NOT REQUIRED HERE JUST DID FOR TESTING
  //     async updateNotificationStatus(preference: string, notificationDto: NotificationStatusDto): Promise<ApiResponse<any>> {
  //     return {
  //       success: true,
  //       data: {
  //         preference,
  //         notification_id: notificationDto.notification_id,
  //         status: notificationDto.status,
  //         timestamp: notificationDto.timestamp || new Date().toISOString(),
  //         error: notificationDto.error || null,
  //       },
  //       message: 'Notification status recorded successfully',
  //       meta: {},
  //     };
  //   };

  async getUserById(id: string): Promise<ApiResponses<User>> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    delete user.password;

    return {
      success: true,
      data: user,
      message: 'User retrieved successfully',
      meta: {},
    };
  }

  async getAllUsers(): Promise<ApiResponses<User[]>> {
    const users = await this.userRepository.find();
    users.forEach((user) => delete user.password);
    return {
      success: true,
      data: users,
      message: 'Users retrieved successfully',
      meta: { total: users.length },
    };
  }

  async getUserByEmail(email: string): Promise<ApiResponses<User>> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) throw new NotFoundException('User not found');
    delete user.password;

    return {
      success: true,
      data: user,
      message: 'User retrieved successfully',
      meta: {},
    };
  }

  async getuserTokens(userId: string): Promise<string[]> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return user.push_token || [];
  }

  async getUserPreferences(
    userId: string,
  ): Promise<{ email: boolean; push: boolean }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return user.preferences || { email: true, push: false };
  }

  //   --------- Logout User ---------LOGOUT USE TO CLEAR PUSH TOKEN -----------
  // async logout(userId: string): Promise<ApiResponses<null>> {
  // await this.userRepository.update(userId, { push_token: [] });

  // return {
  //     success: true,
  //     message: 'Logout successful',
  //     data: null,
  //     meta: {},
  // };
  // }
}
