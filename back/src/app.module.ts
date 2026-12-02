import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDatabaseConfig } from './config';
import { AuditModule } from './modules/audit';
import { UsersModule } from './modules/users';
import { AuthModule } from './modules/auth';
import { PropertiesModule } from './modules/properties';
import { NotificationsModule } from './modules/notifications';
import { AppointmentsModule } from './modules/appointments';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        getDatabaseConfig(configService),
    }),
    AuditModule,
    UsersModule,
    AuthModule,
    PropertiesModule,
    NotificationsModule,
    AppointmentsModule,
  ],
})
export class AppModule {}
