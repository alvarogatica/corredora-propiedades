import {
  PropertyCurrency,
  PropertyOperation,
  PropertyStatus,
  PropertyType,
} from '../enums';
import { User } from './user.model';

export interface PropertyImage {
  id: string;
  url: string;
  isCover: boolean;
  sortOrder: number;
}

export interface Property {
  id: string;
  code: string;
  title: string;
  slug: string;
  description: string;
  operation: PropertyOperation;
  type: PropertyType;
  currency: PropertyCurrency;
  price: number;
  status: PropertyStatus;
  region: string;
  commune: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  bedrooms: number;
  bathrooms: number;
  parkingSpaces: number;
  builtArea: number | null;
  totalArea: number | null;
  isActive: boolean;
  agentId: string | null;
  agent?: Partial<User> | null;
  images: PropertyImage[];
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface OperationalProperty {
  id: string;
  code: string;
  title: string;
  slug: string;
  operation: PropertyOperation;
  type: PropertyType;
  currency: PropertyCurrency;
  price: number;
  status: PropertyStatus;
  region: string;
  commune: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  googleMapsUrl: string;
  coverImage: string | null;
  agent: Partial<User> | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
