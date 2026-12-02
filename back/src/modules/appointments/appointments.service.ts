import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Appointment } from './entities';
import {
  CreateAppointmentDto,
  UpdateAppointmentStatusDto,
  VALID_TIME_SLOTS,
} from './dto';
import { AppointmentStatus, PropertyStatus, Role } from '../../common/enums';
import { Property } from '../properties/entities';
import { User } from '../users/entities';
import { AuditService } from '../audit';
import { NotificationsService } from '../notifications';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentsRepository: Repository<Appointment>,
    @InjectRepository(Property)
    private readonly propertiesRepository: Repository<Property>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly auditService: AuditService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getAvailableSlots(propertyId: string, date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new BadRequestException('La fecha debe tener formato YYYY-MM-DD.');
    }

    const booked = await this.appointmentsRepository.find({
      where: {
        propertyId,
        scheduledDate: date,
        status: Not(AppointmentStatus.CANCELLED),
      },
      select: { timeSlot: true },
    });

    const occupiedSet = new Set(booked.map((b) => b.timeSlot));

    return VALID_TIME_SLOTS.map((slot) => ({
      timeSlot: slot,
      available: !occupiedSet.has(slot),
    }));
  }

  async createByClient(
    dto: CreateAppointmentDto,
    clientId: string,
  ): Promise<Appointment> {
    const todayStr = new Date().toISOString().split('T')[0];
    if (dto.scheduledDate < todayStr) {
      throw new BadRequestException(
        'No puedes agendar una visita en una fecha pasada.',
      );
    }

    const property = await this.propertiesRepository.findOne({
      where: { id: dto.propertyId, isActive: true },
    });

    if (!property) {
      throw new NotFoundException('La propiedad seleccionada no existe.');
    }

    if (property.status !== PropertyStatus.AVAILABLE) {
      throw new BadRequestException(
        'Esta propiedad ya no se encuentra disponible para agendar visitas.',
      );
    }

    const conflict = await this.appointmentsRepository.findOne({
      where: {
        propertyId: dto.propertyId,
        scheduledDate: dto.scheduledDate,
        timeSlot: dto.timeSlot,
        status: Not(AppointmentStatus.CANCELLED),
      },
    });

    if (conflict) {
      throw new ConflictException(
        'Este bloque horario ya fue reservado por otro cliente. Elige otro horario.',
      );
    }

    const client = await this.usersRepository.findOne({
      where: { id: clientId },
    });

    const appointment = this.appointmentsRepository.create({
      propertyId: property.id,
      clientId,
      agentId: property.agentId ?? undefined,
      scheduledDate: dto.scheduledDate,
      timeSlot: dto.timeSlot,
      clientNotes: dto.clientNotes?.trim(),
      status: AppointmentStatus.PENDING,
    });

    try {
      const saved = await this.appointmentsRepository.save(appointment);

      await this.notificationsService.notifyAdmins({
        title: 'Nueva solicitud de visita',
        message: `${client?.firstName ?? 'Un cliente'} ${client?.lastName ?? ''} solicitó visitar ${property.code} (${property.title}) el ${dto.scheduledDate} (${dto.timeSlot}).`,
        type: 'APPOINTMENT_NEW',
        referenceId: saved.id,
      });

      return this.findOneWithRelations(saved.id);
    } catch (error: any) {
      if (error?.code === '23505') {
        throw new ConflictException(
          'Este bloque horario acaba de ser reservado. Por favor selecciona otro.',
        );
      }
      throw error;
    }
  }

  async findForClient(clientId: string): Promise<Appointment[]> {
    return this.appointmentsRepository.find({
      where: { clientId },
      relations: { property: { images: true }, agent: true },
      order: { scheduledDate: 'DESC', timeSlot: 'ASC' },
    });
  }

  async cancelByClient(id: string, clientId: string): Promise<Appointment> {
    const appointment = await this.findOneWithRelations(id);

    if (appointment.clientId !== clientId) {
      throw new ForbiddenException('No tienes permiso para modificar esta visita.');
    }

    if (
      appointment.status === AppointmentStatus.COMPLETED ||
      appointment.status === AppointmentStatus.CANCELLED
    ) {
      throw new BadRequestException(
        'No se puede cancelar una visita ya completada o cancelada.',
      );
    }

    appointment.status = AppointmentStatus.CANCELLED;
    await this.appointmentsRepository.save(appointment);

    await this.notificationsService.notifyAdmins({
      title: 'Visita cancelada por cliente',
      message: `El cliente ${appointment.client.firstName} ${appointment.client.lastName} canceló su visita a ${appointment.property.code} del ${appointment.scheduledDate}.`,
      type: 'APPOINTMENT_CANCELLED',
      referenceId: appointment.id,
    });

    return this.findOneWithRelations(id);
  }

  async findAgendaForAgent(agentId: string): Promise<Appointment[]> {
    return this.appointmentsRepository
      .createQueryBuilder('appointment')
      .leftJoinAndSelect('appointment.property', 'property')
      .leftJoinAndSelect('property.images', 'images')
      .leftJoinAndSelect('appointment.client', 'client')
      .leftJoinAndSelect('appointment.agent', 'agent')
      .where('appointment.agentId = :agentId', { agentId })
      .orWhere(
        '(appointment.agentId IS NULL AND appointment.status = :pending)',
        { pending: AppointmentStatus.PENDING },
      )
      .orderBy('appointment.scheduledDate', 'ASC')
      .addOrderBy('appointment.timeSlot', 'ASC')
      .getMany();
  }

  async findOneForUser(
    id: string,
    userId: string,
    role: Role,
  ): Promise<Appointment> {
    const appointment = await this.findOneWithRelations(id);

    if (role === Role.CLIENT && appointment.clientId !== userId) {
      throw new ForbiddenException('No tienes acceso a esta visita.');
    }

    if (
      role === Role.AGENT &&
      appointment.agentId &&
      appointment.agentId !== userId
    ) {
      throw new ForbiddenException(
        'Esta visita ya está asignada a otro corredor.',
      );
    }

    return appointment;
  }

  async updateStatusByStaff(
    id: string,
    dto: UpdateAppointmentStatusDto,
    staffId: string,
    role: Role,
  ): Promise<Appointment> {
    const appointment = await this.findOneWithRelations(id);

    if (
      role === Role.AGENT &&
      appointment.agentId &&
      appointment.agentId !== staffId
    ) {
      throw new ForbiddenException('Esta visita pertenece a otro corredor.');
    }

    if (role === Role.AGENT && !appointment.agentId) {
      appointment.agentId = staffId;
    }

    appointment.status = dto.status;
    if (dto.agentNotes !== undefined) {
      appointment.agentNotes = dto.agentNotes.trim();
    }

    await this.appointmentsRepository.save(appointment);

    await this.auditService.log({
      userId: staffId,
      action: `APPOINTMENT_${dto.status}`,
      entityType: 'APPOINTMENT',
      entityId: appointment.id,
      details: {
        propertyCode: appointment.property.code,
        scheduledDate: appointment.scheduledDate,
        timeSlot: appointment.timeSlot,
        status: dto.status,
      },
    });

    const statusLabels: Record<AppointmentStatus, string> = {
      [AppointmentStatus.PENDING]: 'pendiente',
      [AppointmentStatus.CONFIRMED]: 'confirmada',
      [AppointmentStatus.COMPLETED]: 'completada',
      [AppointmentStatus.CANCELLED]: 'cancelada',
    };

    await this.notificationsService.create({
      userId: appointment.clientId,
      title: `Tu visita fue ${statusLabels[dto.status]}`,
      message: `La visita para ${appointment.property.code} (${appointment.property.title}) del ${appointment.scheduledDate} (${appointment.timeSlot}) ahora está ${statusLabels[dto.status]}.`,
      type: `APPOINTMENT_${dto.status}`,
      referenceId: appointment.id,
    });

    return this.findOneWithRelations(id);
  }

  async findAllForAdmin(filters?: { agentId?: string; clientId?: string }) {
    return this.appointmentsRepository.find({
      where: {
        ...(filters?.agentId ? { agentId: filters.agentId } : {}),
        ...(filters?.clientId ? { clientId: filters.clientId } : {}),
      },
      relations: { property: true, client: true, agent: true },
      withDeleted: true,
      order: { scheduledDate: 'DESC', timeSlot: 'ASC' },
    });
  }

  private async findOneWithRelations(id: string): Promise<Appointment> {
    const appointment = await this.appointmentsRepository.findOne({
      where: { id },
      relations: { property: { images: true }, client: true, agent: true },
      withDeleted: true,
    });

    if (!appointment) {
      throw new NotFoundException('La visita solicitada no existe.');
    }

    return appointment;
  }
}
