import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AppointmentStatus } from '../enums';
import { Appointment, AvailableSlotsResponse } from '../models';

export interface CreateAppointmentPayload {
  propertyId: string;
  scheduledDate: string;
  timeSlot: string;
  clientNotes?: string;
}

export interface UpdateAppointmentStatusPayload {
  status: AppointmentStatus;
  agentNotes?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AppointmentsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/appointments`;

  getAvailableSlots(propertyId: string, date: string): Observable<AvailableSlotsResponse> {
    const params = new HttpParams().set('date', date);
    return this.http.get<AvailableSlotsResponse>(`${this.apiUrl}/slots/${propertyId}`, { params });
  }

  createAppointment(payload: CreateAppointmentPayload): Observable<Appointment> {
    return this.http.post<Appointment>(this.apiUrl, payload);
  }

  getMyAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.apiUrl}/my`);
  }

  cancelMyAppointment(id: string): Observable<Appointment> {
    return this.http.patch<Appointment>(`${this.apiUrl}/${id}/cancel`, {});
  }

  getAgentAgenda(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.apiUrl}/agent/agenda`);
  }

  getAdminAppointments(filters?: { agentId?: string; clientId?: string }): Observable<Appointment[]> {
    let params = new HttpParams();
    if (filters?.agentId) params = params.set('agentId', filters.agentId);
    if (filters?.clientId) params = params.set('clientId', filters.clientId);
    return this.http.get<Appointment[]>(`${this.apiUrl}/admin/all`, { params });
  }

  getAppointmentById(id: string): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.apiUrl}/${id}`);
  }

  updateAppointmentStatus(
    id: string,
    payload: UpdateAppointmentStatusPayload,
  ): Observable<Appointment> {
    return this.http.patch<Appointment>(`${this.apiUrl}/${id}/status`, payload);
  }
}
