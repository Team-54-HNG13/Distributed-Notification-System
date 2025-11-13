//  -------------- DATABASE CONFIGURATION FILE --------------

import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const getDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get('POSTGRES_HOST', 'localhost'),
  port: parseInt(configService.get('POSTGRES_PORT', '5432')),
  username: configService.get('POSTGRES_USER', 'postgres'),
  password: configService.get('POSTGRES_PASSWORD', 'password'),
  database: configService.get('POSTGRES_DB', 'user_service_db'),
  autoLoadEntities: true,
  synchronize: true, // Use only in development
});
