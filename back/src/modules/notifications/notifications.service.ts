import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities';
import { User } from '../users/entities';
import { Role } from '../../common/enums';

export interface CreateNotificationParams {
  userId: string;
  title: string;
  message: string;
  type?: string;
  referenceId?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationsRepository: Repository<Notification>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(params: CreateNotificationParams): Promise<Notification> {
    const notification = this.notificationsRepository.create({
      userId: params.userId,
      title: params.title,
      message: params.message,
      type: params.type ?? 'INFO',
      referenceId: params.referenceId,
      isRead: false,
    });
    return this.notificationsRepository.save(notification);
  }

  async notifyAdmins(
    params: Omit<CreateNotificationParams, 'userId'>,
  ): Promise<void> {
    const admins = await this.usersRepository.find({
      where: { role: Role.ADMIN, isActive: true },
      select: { id: true },
    });

    if (admins.length === 0) return;

    const notifications = admins.map((admin) =>
      this.notificationsRepository.create({
        userId: admin.id,
        title: params.title,
        message: params.message,
        type: params.type ?? 'APPOINTMENT_NEW',
        referenceId: params.referenceId,
        isRead: false,
      }),
    );

    await this.notificationsRepository.save(notifications);
  }

  async findMyNotifications(userId: string): Promise<Notification[]> {
    return this.notificationsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 30,
    });
  }

  async countUnread(userId: string): Promise<{ unreadCount: number }> {
    const unreadCount = await this.notificationsRepository.count({
      where: { userId, isRead: false },
    });
    return { unreadCount };
  }

  async markAsRead(id: string, userId: string): Promise<Notification> {
    const notification = await this.notificationsRepository.findOne({
      where: { id, userId },
    });

    if (!notification) {
      throw new NotFoundException('Notificación no encontrada.');
    }

    notification.isRead = true;
    return this.notificationsRepository.save(notification);
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationsRepository.update(
      { userId, isRead: false },
      { isRead: true },
    );
  }
}
