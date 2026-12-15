import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Role } from '../enums';
import { AuthResponse, User } from '../models';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly tokenKey = 'corredora_token';
  private readonly userKey = 'corredora_user';

  private readonly userSignal = signal<User | null>(this.loadStoredUser());

  readonly currentUser = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.userSignal() !== null && !!this.getToken());
  readonly userRole = computed(() => this.userSignal()?.role ?? null);
  readonly isClient = computed(() => this.userSignal()?.role === Role.CLIENT);
  readonly isAgent = computed(() => this.userSignal()?.role === Role.AGENT);
  readonly isAdmin = computed(() => this.userSignal()?.role === Role.ADMIN);

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, payload)
      .pipe(tap((res) => this.saveSession(res)));
  }

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/register`, payload)
      .pipe(tap((res) => this.saveSession(res)));
  }

  refreshProfile(): Observable<User> {
    return this.http.get<User>(`${environment.apiUrl}/users/me`).pipe(
      tap((user) => {
        localStorage.setItem(this.userKey, JSON.stringify(user));
        this.userSignal.set(user);
      }),
    );
  }

  updateStoredUser(user: User): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.userSignal.set(user);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  logout(redirectToLogin = true): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.userSignal.set(null);

    if (redirectToLogin) {
      this.router.navigate(['/login']);
    }
  }

  redirectByRole(): void {
    const role = this.userRole();
    if (role === Role.ADMIN) {
      this.router.navigate(['/admin/dashboard']);
    } else if (role === Role.AGENT) {
      this.router.navigate(['/corredor/agenda']);
    } else {
      this.router.navigate(['/propiedades']);
    }
  }

  private saveSession(res: AuthResponse): void {
    localStorage.setItem(this.tokenKey, res.access_token);
    localStorage.setItem(this.userKey, JSON.stringify(res.user));
    this.userSignal.set(res.user);
  }

  private loadStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(this.userKey);
      const token = localStorage.getItem(this.tokenKey);
      if (!raw || !token) return null;
      return JSON.parse(raw) as User;
    } catch {
      localStorage.removeItem(this.userKey);
      localStorage.removeItem(this.tokenKey);
      return null;
    }
  }
}
