import {
  AppointmentStatus,
  PropertyCurrency,
  PropertyOperation,
  PropertyStatus,
  PropertyType,
  Role,
} from '../../core/enums';

export const OPERATION_LABELS: Record<PropertyOperation, string> = {
  [PropertyOperation.SALE]: 'Venta',
  [PropertyOperation.RENT]: 'Arriendo',
};

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  [PropertyType.HOUSE]: 'Casa',
  [PropertyType.APARTMENT]: 'Departamento',
  [PropertyType.LAND]: 'Terreno',
  [PropertyType.LOT]: 'Parcela',
  [PropertyType.COMMERCIAL]: 'Local Comercial',
};

export const PROPERTY_STATUS_LABELS: Record<PropertyStatus, string> = {
  [PropertyStatus.AVAILABLE]: 'Disponible',
  [PropertyStatus.RESERVED]: 'Reservada',
  [PropertyStatus.SOLD]: 'Vendida',
  [PropertyStatus.RENTED]: 'Arrendada',
};

export const PROPERTY_STATUS_BADGE: Record<PropertyStatus, string> = {
  [PropertyStatus.AVAILABLE]: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  [PropertyStatus.RESERVED]: 'bg-amber-100 text-amber-800 border-amber-200',
  [PropertyStatus.SOLD]: 'bg-rose-100 text-rose-800 border-rose-200',
  [PropertyStatus.RENTED]: 'bg-slate-200 text-slate-800 border-slate-300',
};

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  [AppointmentStatus.PENDING]: 'Pendiente',
  [AppointmentStatus.CONFIRMED]: 'Confirmada',
  [AppointmentStatus.COMPLETED]: 'Completada',
  [AppointmentStatus.CANCELLED]: 'Cancelada',
};

export const APPOINTMENT_STATUS_BADGE: Record<AppointmentStatus, string> = {
  [AppointmentStatus.PENDING]: 'bg-amber-100 text-amber-800 border-amber-200',
  [AppointmentStatus.CONFIRMED]: 'bg-sky-100 text-sky-800 border-sky-200',
  [AppointmentStatus.COMPLETED]: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  [AppointmentStatus.CANCELLED]: 'bg-rose-100 text-rose-800 border-rose-200',
};

export const ROLE_LABELS: Record<Role, string> = {
  [Role.CLIENT]: 'Cliente',
  [Role.AGENT]: 'Corredor',
  [Role.ADMIN]: 'Administrador',
};

export const CURRENCY_LABELS: Record<PropertyCurrency, string> = {
  [PropertyCurrency.CLP]: 'Pesos (CLP)',
  [PropertyCurrency.UF]: 'UF',
};
