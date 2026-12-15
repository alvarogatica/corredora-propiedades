import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../models';

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  password?: string;
}

export interface CreateAgentPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
}

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/users`;

  getPublicAgents(): Observable<Partial<User>[]> {
    return this.http.get<Partial<User>[]>(`${this.apiUrl}/agents/public`);
  }

  getMyProfile(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/me`);
  }

  updateMyProfile(payload: UpdateProfilePayload): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/me`, payload);
  }

  uploadMyAvatar(file: File): Observable<User> {
    const formData = new FormData();
    formData.append('avatar', file);
    return this.http.patch<User>(`${this.apiUrl}/me/avatar`, formData);
  }

  // Endpoints exclusivos de ADMIN
  createAgent(payload: CreateAgentPayload): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/agents`, payload);
  }

  getAllAgents(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/agents`);
  }

  getAllClients(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/clients`);
  }

  deactivateAgent(id: string): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/agents/${id}`);
  }

  reactivateAgent(id: string): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/agents/${id}/reactivate`, {});
  }
}
