import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  PropertyCurrency,
  PropertyOperation,
  PropertyStatus,
  PropertyType,
} from '../enums';
import {
  OperationalProperty,
  PaginatedResponse,
  Property,
  PropertyImage,
} from '../models';

export interface PropertyFilterParams {
  search?: string;
  operation?: PropertyOperation | '';
  type?: PropertyType | '';
  currency?: PropertyCurrency | '';
  region?: string;
  commune?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  page?: number;
  limit?: number;
}

export interface UpsertPropertyPayload {
  title: string;
  description: string;
  operation: PropertyOperation;
  type: PropertyType;
  currency: PropertyCurrency;
  price: number;
  status?: PropertyStatus;
  region: string;
  commune: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  bedrooms: number;
  bathrooms: number;
  parkingSpaces: number;
  builtArea?: number | null;
  totalArea?: number | null;
  agentId?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class PropertiesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/properties`;

  getPublicProperties(filters: PropertyFilterParams = {}): Observable<PaginatedResponse<Property>> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return this.http.get<PaginatedResponse<Property>>(this.apiUrl, { params });
  }

  getPropertyBySlug(slug: string): Observable<Property> {
    return this.http.get<Property>(`${this.apiUrl}/slug/${slug}`);
  }

  getOperationalProperties(): Observable<OperationalProperty[]> {
    return this.http.get<OperationalProperty[]>(`${this.apiUrl}/agent/operational`);
  }

  getAdminProperties(): Observable<Property[]> {
    return this.http.get<Property[]>(`${this.apiUrl}/admin/all`);
  }

  getAdminPropertyById(id: string): Observable<Property> {
    return this.http.get<Property>(`${this.apiUrl}/admin/${id}`);
  }

  createProperty(payload: UpsertPropertyPayload): Observable<Property> {
    return this.http.post<Property>(this.apiUrl, payload);
  }

  updateProperty(id: string, payload: Partial<UpsertPropertyPayload>): Observable<Property> {
    return this.http.patch<Property>(`${this.apiUrl}/${id}`, payload);
  }

  deactivateProperty(id: string): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  reactivateProperty(id: string): Observable<Property> {
    return this.http.patch<Property>(`${this.apiUrl}/${id}/reactivate`, {});
  }

  uploadImages(propertyId: string, files: File[]): Observable<PropertyImage[]> {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    return this.http.post<PropertyImage[]>(`${this.apiUrl}/${propertyId}/images`, formData);
  }

  setCoverImage(propertyId: string, imageId: string): Observable<unknown> {
    return this.http.patch(`${this.apiUrl}/${propertyId}/images/${imageId}/cover`, {});
  }

  deleteImage(propertyId: string, imageId: string): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${propertyId}/images/${imageId}`);
  }
}
