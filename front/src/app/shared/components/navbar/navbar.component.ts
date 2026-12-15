import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideBell,
  LucideBuilding2,
  LucideCheckCheck,
  LucideLogOut,
  LucideMenu,
  LucideUser,
  LucideX,
} from '@lucide/angular';
import { AuthService, NotificationsService, Role } from '../../../core';
import { ROLE_LABELS, resolveUploadUrl } from '../../utils';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    DatePipe,
    LucideBuilding2,
    LucideBell,
    LucideLogOut,
    LucideMenu,
    LucideX,
    LucideUser,
    LucideCheckCheck,
  ],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly notificationsService = inject(NotificationsService);

  readonly mobileMenuOpen = signal(false);
  readonly notifOpen = signal(false);

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      if (user && (user.role === Role.CLIENT || user.role === Role.ADMIN)) {
        this.notificationsService.refreshUnreadCount().subscribe({ error: () => {} });
      } else {
        this.notificationsService.clearState();
      }
    });
  }

  toggleNotifications(): void {
    const nextState = !this.notifOpen();
    this.notifOpen.set(nextState);
    if (nextState) {
      this.notificationsService.loadNotifications().subscribe({ error: () => {} });
    }
  }

  markOneRead(id: string, isRead: boolean): void {
    if (isRead) return;
    this.notificationsService.markAsRead(id).subscribe({ error: () => {} });
  }

  markAllRead(): void {
    this.notificationsService.markAllAsRead().subscribe({ error: () => {} });
  }

  profileRoute(): string {
    const role = this.auth.userRole();
    if (role === Role.ADMIN) return '/admin/dashboard';
    if (role === Role.AGENT) return '/corredor/perfil';
    return '/mi-cuenta/perfil';
  }

  roleLabel(): string {
    const role = this.auth.userRole();
    return role ? ROLE_LABELS[role] : '';
  }

  avatarUrl(): string | null {
    return resolveUploadUrl(this.auth.currentUser()?.avatarUrl);
  }

  userInitials(): string {
    const user = this.auth.currentUser();
    if (!user) return 'U';
    return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  }

  logout(): void {
    this.notifOpen.set(false);
    this.mobileMenuOpen.set(false);
    this.notificationsService.clearState();
    this.auth.logout(true);
  }
}
