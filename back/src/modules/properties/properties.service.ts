import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { existsSync, unlinkSync } from 'fs';
import { join } from 'path';
import { Property, PropertyImage } from './entities';
import {
  CreatePropertyDto,
  UpdatePropertyDto,
  FilterPropertiesDto,
} from './dto';
import { Role } from '../../common/enums';
import { AuditService } from '../audit';
import { User } from '../users/entities';

@Injectable()
export class PropertiesService {
  private readonly logger = new Logger(PropertiesService.name);

  constructor(
    @InjectRepository(Property)
    private readonly propertiesRepository: Repository<Property>,
    @InjectRepository(PropertyImage)
    private readonly imagesRepository: Repository<PropertyImage>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Genera un código correlativo único (ej: PROP-1001, PROP-1002).
   */
  private async generateUniqueCode(): Promise<string> {
    const count = await this.propertiesRepository.count({ withDeleted: true });
    let nextNumber = 1001 + count;
    let candidate = `PROP-${nextNumber}`;

    while (
      await this.propertiesRepository.findOne({
        where: { code: candidate },
        withDeleted: true,
      })
    ) {
      nextNumber++;
      candidate = `PROP-${nextNumber}`;
    }

    return candidate;
  }

  /**
   * Genera un slug limpio en español/inglés para URLs amigables (/propiedad/casa-en-las-condes-prop-1001).
   */
  private generateSlug(title: string, code: string): string {
    const base = title
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');

    return `${base}-${code.toLowerCase()}`;
  }

  /**
   * Valida que el agente asignado exista, sea AGENT y esté activo.
   */
  private async validateAgent(agentId: string): Promise<User> {
    const agent = await this.usersRepository.findOne({
      where: { id: agentId, role: Role.AGENT, isActive: true },
    });
    if (!agent) {
      throw new BadRequestException(
        'El corredor asignado no existe o se encuentra desactivado.',
      );
    }
    return agent;
  }

  /**
   * Crear propiedad (Exclusivo ADMIN).
   */
  async create(dto: CreatePropertyDto, adminId: string): Promise<Property> {
    if (dto.agentId) {
      await this.validateAgent(dto.agentId);
    }

    const code = await this.generateUniqueCode();
    const slug = this.generateSlug(dto.title, code);

    const property = this.propertiesRepository.create({
      ...dto,
      code,
      slug,
      isActive: true,
    });

    const saved = await this.propertiesRepository.save(property);

    await this.auditService.log({
      userId: adminId,
      action: 'CREATE_PROPERTY',
      entityType: 'PROPERTY',
      entityId: saved.id,
      details: { code: saved.code, title: saved.title, price: saved.price },
    });

    return this.findOneByIdForAdmin(saved.id);
  }

  /**
   * Actualizar propiedad (Exclusivo ADMIN).
   */
  async update(
    id: string,
    dto: UpdatePropertyDto,
    adminId: string,
  ): Promise<Property> {
    const property = await this.findOneByIdForAdmin(id);

    if (dto.agentId !== undefined && dto.agentId !== null) {
      await this.validateAgent(dto.agentId);
    }

    if (dto.title && dto.title !== property.title) {
      property.slug = this.generateSlug(dto.title, property.code);
    }

    Object.assign(property, dto);
    await this.propertiesRepository.save(property);

    await this.auditService.log({
      userId: adminId,
      action: 'UPDATE_PROPERTY',
      entityType: 'PROPERTY',
      entityId: property.id,
      details: { code: property.code, updatedFields: Object.keys(dto) },
    });

    return this.findOneByIdForAdmin(property.id);
  }

  /**
   * Soft Delete de propiedad (Exclusivo ADMIN): desaparece del catálogo público pero conserva historial.
   */
  async deactivate(id: string, adminId: string): Promise<void> {
    const property = await this.findOneByIdForAdmin(id);

    property.isActive = false;
    await this.propertiesRepository.save(property);
    await this.propertiesRepository.softRemove(property);

    await this.auditService.log({
      userId: adminId,
      action: 'DEACTIVATE_PROPERTY',
      entityType: 'PROPERTY',
      entityId: property.id,
      details: { code: property.code, title: property.title },
    });
  }

  /**
   * Reactivar propiedad desactivada (Exclusivo ADMIN).
   */
  async reactivate(id: string, adminId: string): Promise<Property> {
    const property = await this.findOneByIdForAdmin(id);

    await this.propertiesRepository.restore(id);
    property.isActive = true;
    property.deletedAt = undefined;
    await this.propertiesRepository.save(property);

    await this.auditService.log({
      userId: adminId,
      action: 'REACTIVATE_PROPERTY',
      entityType: 'PROPERTY',
      entityId: property.id,
      details: { code: property.code, title: property.title },
    });

    return this.findOneByIdForAdmin(id);
  }
    /**
   * Catálogo público con filtros chilenos y paginación.
   */
  async findAllPublic(filters: FilterPropertiesDto) {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 12;
    const skip = (page - 1) * limit;

    const qb = this.propertiesRepository
      .createQueryBuilder('property')
      .leftJoinAndSelect('property.images', 'images')
      .leftJoin('property.agent', 'agent')
      .addSelect([
        'agent.id',
        'agent.firstName',
        'agent.lastName',
        'agent.phone',
        'agent.email',
        'agent.avatarUrl',
      ])
      .where('property.isActive = :isActive', { isActive: true });

    if (filters.search) {
      qb.andWhere(
        '(LOWER(property.title) LIKE LOWER(:search) OR LOWER(property.commune) LIKE LOWER(:search) OR LOWER(property.code) LIKE LOWER(:search))',
        { search: `%${filters.search.trim()}%` },
      );
    }

    if (filters.operation) {
      qb.andWhere('property.operation = :operation', {
        operation: filters.operation,
      });
    }

    if (filters.type) {
      qb.andWhere('property.type = :type', { type: filters.type });
    }

    if (filters.currency) {
      qb.andWhere('property.currency = :currency', {
        currency: filters.currency,
      });
    }

    if (filters.status) {
      qb.andWhere('property.status = :status', { status: filters.status });
    }

    if (filters.region) {
      qb.andWhere('LOWER(property.region) = LOWER(:region)', {
        region: filters.region.trim(),
      });
    }

    if (filters.commune) {
      qb.andWhere('LOWER(property.commune) LIKE LOWER(:commune)', {
        commune: `%${filters.commune.trim()}%`,
      });
    }

    if (filters.minPrice !== undefined) {
      qb.andWhere('property.price >= :minPrice', {
        minPrice: filters.minPrice,
      });
    }

    if (filters.maxPrice !== undefined) {
      qb.andWhere('property.price <= :maxPrice', {
        maxPrice: filters.maxPrice,
      });
    }

    if (filters.minBedrooms !== undefined) {
      qb.andWhere('property.bedrooms >= :minBedrooms', {
        minBedrooms: filters.minBedrooms,
      });
    }

    if (filters.minBathrooms !== undefined) {
      qb.andWhere('property.bathrooms >= :minBathrooms', {
        minBathrooms: filters.minBathrooms,
      });
    }

    qb.orderBy('property.createdAt', 'DESC')
      .addOrderBy('images.isCover', 'DESC')
      .addOrderBy('images.sortOrder', 'ASC')
      .skip(skip)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Ficha técnica pública por slug (/propiedad/:slug).
   */
  async findBySlugPublic(slug: string): Promise<Property> {
    const property = await this.propertiesRepository.findOne({
      where: { slug, isActive: true },
      relations: { images: true, agent: true },

    });

    if (!property) {
      throw new NotFoundException('La propiedad solicitada no existe o ya no está disponible.');
    }

    if (property.images) {
      property.images.sort(
        (a, b) => Number(b.isCover) - Number(a.isCover) || a.sortOrder - b.sortOrder,
      );
    }

    return property;
  }

  /**
   * Obtener propiedad por ID para ADMIN (incluye desactivadas).
   */
  async findOneByIdForAdmin(id: string): Promise<Property> {
    const property = await this.propertiesRepository.findOne({
      where: { id },
      relations: { images: true, agent: true },
      withDeleted: true,
    });

    if (!property) {
      throw new NotFoundException('Propiedad no encontrada.');
    }

    if (property.images) {
      property.images.sort(
        (a, b) => Number(b.isCover) - Number(a.isCover) || a.sortOrder - b.sortOrder,
      );
    }

    return property;
  }

  /**
   * Listado completo de propiedades para ADMIN (incluye desactivadas / Soft Delete).
   */
  async findAllForAdmin(): Promise<Property[]> {
    return this.propertiesRepository.find({
      relations: { images: true, agent: true },
      withDeleted: true,
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Vista Operativa Compacta para corredores (/corredor/propiedades).
   */
  async findOperationalForAgent() {
    const properties = await this.propertiesRepository.find({
      where: { isActive: true },
      select: {
        id: true,
        code: true,
        title: true,
        slug: true,
        operation: true,
        type: true,
        currency: true,
        price: true,
        status: true,
        region: true,
        commune: true,
        address: true,
        latitude: true,
        longitude: true,
        agentId: true,
      },
      order: { code: 'ASC' },
    });

    return properties.map((prop) => {
      const mapsDestination =
        prop.latitude && prop.longitude
          ? `${prop.latitude},${prop.longitude}`
          : encodeURIComponent(`${prop.address}, ${prop.commune}, ${prop.region}, Chile`);

      return {
        ...prop,
        googleMapsUrl: `https://google.com{mapsDestination}`,
      };
    });
  }

  /**
   * Subir una o varias imágenes a una propiedad (Exclusivo ADMIN).
   */
  async addImages(
    propertyId: string,
    files: Express.Multer.File[],
    adminId: string,
  ): Promise<Property> {
    const property = await this.findOneByIdForAdmin(propertyId);
    const existingImages = property.images ?? [];
    const hasCover = existingImages.some((img) => img.isCover);

    const newImages = files.map((file, index) =>
      this.imagesRepository.create({
        propertyId: property.id,
        url: `/uploads/properties/${file.filename}`,
        isCover: !hasCover && index === 0,
        sortOrder: existingImages.length + index,
      }),
    );

    await this.imagesRepository.save(newImages);

    await this.auditService.log({
      userId: adminId,
      action: 'UPLOAD_PROPERTY_IMAGES',
      entityType: 'PROPERTY',
      entityId: property.id,
      details: { code: property.code, uploadedCount: files.length },
    });

    return this.findOneByIdForAdmin(property.id);
  }

  /**
   * Marcar una imagen específica como portada de la propiedad (Exclusivo ADMIN).
   */
  async setCoverImage(
    propertyId: string,
    imageId: string,
    adminId: string,
  ): Promise<Property> {
    const property = await this.findOneByIdForAdmin(propertyId);
    const target = property.images?.find((img) => img.id === imageId);

    if (!target) {
      throw new NotFoundException('La imagen indicada no pertenece a esta propiedad.');
    }

    await this.imagesRepository.update(
      { propertyId: property.id },
      { isCover: false },
    );
    await this.imagesRepository.update({ id: imageId }, { isCover: true });

    await this.auditService.log({
      userId: adminId,
      action: 'SET_PROPERTY_COVER',
      entityType: 'PROPERTY',
      entityId: property.id,
      details: { code: property.code, imageId },
    });

    return this.findOneByIdForAdmin(property.id);
  }

  /**
   * Eliminar una imagen de una propiedad y borrar el archivo físico del disco (Exclusivo ADMIN).
   */
  async removeImage(
    propertyId: string,
    imageId: string,
    adminId: string,
  ): Promise<Property> {
    const property = await this.findOneByIdForAdmin(propertyId);
    const target = property.images?.find((img) => img.id === imageId);

    if (!target) {
      throw new NotFoundException('La imagen indicada no pertenece a esta propiedad.');
    }

    if (target.url.startsWith('/uploads/properties/')) {
      const filePath = join(process.cwd(), target.url);
      if (existsSync(filePath)) {
        try {
          unlinkSync(filePath);
        } catch (error) {
          this.logger.warn(
            `No se pudo eliminar la imagen del disco (${filePath}): ${error}`,
          );
        }
      }
    }

    await this.imagesRepository.remove(target);

    if (target.isCover) {
      const remaining = await this.imagesRepository.find({
        where: { propertyId: property.id },
        order: { sortOrder: 'ASC' },
      });
      if (remaining.length > 0) {
        remaining[0].isCover = true;
        await this.imagesRepository.save(remaining[0]);
      }
    }

    await this.auditService.log({
      userId: adminId,
      action: 'DELETE_PROPERTY_IMAGE',
      entityType: 'PROPERTY',
      entityId: property.id,
      details: { code: property.code, imageId },
    });

    return this.findOneByIdForAdmin(property.id);
  }

}
