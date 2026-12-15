import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AppNotification } from '../models';

@Injectable({
  providedIn: 'root',
})
export class NotificationsService {
  private readonly http = inject(HttpClient);

  private readonly notificationsSignal = signal<AppNotification[]>([]);
  private readonly unreadCountSignal = signal<number>(0);

  readonly notifications = this.notificationsSignal.asReadonly();
  readonly unreadCount = this.unreadCountSignal.asReadonly();

  loadNotifications(): Observable<AppNotification[]> {
    return this.http.get<AppNotification[]>(`${environment.apiUrl}/notifications`).pipe(
      tap((items) => {
        this.notificationsSignal.set(items);
        this.unreadCountSignal.set(items.filter((n) => !n.isRead).length);
      }),
    );
  }

  refreshUnreadCount(): Observable<{ count: number }> {
    return this.http
      .get<{ count: number }>(`${environment.apiUrl}/notifications/unread-count`)
      .pipe(tap((res) => this.unreadCountSignal.set(res.count)));
  }

  markAsRead(id: string): Observable<AppNotification> {
    return this.http
      .patch<AppNotification>(`${environment.apiUrl}/notifications/${id}/read`, {})
      .pipe(
        tap(() => {
          this.notificationsSignal.update((list) =>
            list.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
          );
          this.unreadCountSignal.update((c) => Math.max(0, c - 1));
        }),
      );
  }

  markAllAsRead(): Observable<unknown> {
    return this.http.patch(`${environment.apiUrl}/notifications/read-all`, {}).pipe(
      tap(() => {
        this.notificationsSignal.update((list) =>
          list.map((item) => ({ ...item, isRead: true })),
        );
        this.unreadCountSignal.set(0);
      }),
    );
  }

  clearState(): void {
    this.notificationsSignal.set([]);
    this.unreadCountSignal.set(0);
  }
}
