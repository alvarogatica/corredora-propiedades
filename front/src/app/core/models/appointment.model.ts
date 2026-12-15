import { AppointmentStatus } from '../enums';
import { Property } from './property.model';
import { User } from './user.model';

export interface Appointment {
  id: string;
  propertyId: string;
  clientId: string;
  agentId: string | null;
  scheduledDate: string;
  timeSlot: string;
  status: AppointmentStatus;
  clientNotes: string | null;
  agentNotes: string | null;
  property?: Partial<Property>;
  client?: Partial<User>;
  agent?: Partial<User> | null;
  createdAt: string;
  updatedAt?: string;
}

export interface AvailableSlotsResponse {
  propertyId: string;
  date: string;
  availableSlots: string[];
  bookedSlots: string[];
}
