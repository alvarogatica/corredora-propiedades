import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { CreateAgentDto, UpdateProfileDto } from './dto';
import { Role } from '../../common/enums';
import { Roles, CurrentUser } from '../../common/decorators';
import type { AuthenticatedUser } from '../../common/decorators';
import { RolesGuard } from '../../common/guards';
import { createMulterImageOptions } from '../../common/utils';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('agents/public')
  getPublicAgents() {
    return this.usersService.findPublicAgents();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  getMyProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.findById(user.id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('me')
  updateMyProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateOwnProfile(user.id, dto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch('me/avatar')
  @UseInterceptors(
    FileInterceptor('avatar', createMulterImageOptions('avatars', 5)),
  )
  updateMyAvatar(
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException(
        'Debes adjuntar una imagen válida en el campo "avatar" (JPG, PNG o WEBP, máx. 5 MB).',
      );
    }
    return this.usersService.updateAvatar(user.id, file.filename);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Post('agents')
  createAgent(
    @Body() dto: CreateAgentDto,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.usersService.createAgent(dto, admin.id);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Get('agents')
  getAllAgentsForAdmin() {
    return this.usersService.findAllAgentsForAdmin();
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Get('clients')
  getAllClientsForAdmin() {
    return this.usersService.findAllClientsForAdmin();
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Delete('agents/:id')
  deactivateAgent(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.usersService.deactivateAgent(id, admin.id);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('agents/:id/reactivate')
  reactivateAgent(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.usersService.reactivateAgent(id, admin.id);
  }
}
