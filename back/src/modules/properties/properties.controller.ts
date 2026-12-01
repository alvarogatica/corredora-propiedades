import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FilesInterceptor } from '@nestjs/platform-express';
import { PropertiesService } from './properties.service';
import {
  CreatePropertyDto,
  UpdatePropertyDto,
  FilterPropertiesDto,
} from './dto';
import { Role } from '../../common/enums';
import { Roles, CurrentUser } from '../../common/decorators';
import type { AuthenticatedUser } from '../../common/decorators';
import { RolesGuard } from '../../common/guards';
import { createMulterImageOptions } from '../../common/utils';

@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  /**
   * Catálogo público con filtros chilenos y paginación.
   */
  @Get()
  findAllPublic(@Query() filters: FilterPropertiesDto) {
    return this.propertiesService.findAllPublic(filters);
  }

  /**
   * Vista Operativa Compacta para corredores (/corredor/propiedades).
   */
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.AGENT, Role.ADMIN)
  @Get('agent/operational')
  findOperationalForAgent() {
    return this.propertiesService.findOperationalForAgent();
  }

  /**
   * Listado completo de propiedades para ADMIN (incluye desactivadas).
   */
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/all')
  findAllForAdmin() {
    return this.propertiesService.findAllForAdmin();
  }

  /**
   * Detalle de propiedad por ID para ADMIN (incluye desactivadas).
   */
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/:id')
  findOneForAdmin(@Param('id', ParseUUIDPipe) id: string) {
    return this.propertiesService.findOneByIdForAdmin(id);
  }

  /**
   * Ficha técnica pública por slug (/propiedad/:slug).
   */
  @Get('slug/:slug')
  findBySlugPublic(@Param('slug') slug: string) {
    return this.propertiesService.findBySlugPublic(slug);
  }

  /**
   * Crear propiedad (Exclusivo ADMIN).
   */
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  create(
    @Body() dto: CreatePropertyDto,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.propertiesService.create(dto, admin.id);
  }

  /**
   * Editar propiedad (Exclusivo ADMIN).
   */
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePropertyDto,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.propertiesService.update(id, dto, admin.id);
  }

  /**
   * Desactivar propiedad mediante Soft Delete (Exclusivo ADMIN).
   */
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  deactivate(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.propertiesService.deactivate(id, admin.id);
  }

  /**
   * Reactivar propiedad desactivada (Exclusivo ADMIN).
   */
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/reactivate')
  reactivate(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.propertiesService.reactivate(id, admin.id);
  }

  /**
   * Subir hasta 10 imágenes a una propiedad (Exclusivo ADMIN).
   */
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Post(':id/images')
  @UseInterceptors(
    FilesInterceptor('images', 10, createMulterImageOptions('properties', 5)),
  )
  uploadImages(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException(
        'Debes seleccionar al menos una imagen válida en el campo "images" (JPG, PNG o WEBP, máx. 5 MB c/u).',
      );
    }
    return this.propertiesService.addImages(id, files, admin.id);
  }

  /**
   * Marcar imagen como portada de la propiedad (Exclusivo ADMIN).
   */
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/images/:imageId/cover')
  setCoverImage(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('imageId', ParseUUIDPipe) imageId: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.propertiesService.setCoverImage(id, imageId, admin.id);
  }

  /**
   * Eliminar imagen de una propiedad (Exclusivo ADMIN).
   */
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id/images/:imageId')
  removeImage(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('imageId', ParseUUIDPipe) imageId: string,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.propertiesService.removeImage(id, imageId, admin.id);
  }
}
