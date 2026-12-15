import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideArrowLeft,
  LucideBath,
  LucideBedDouble,
  LucideBuilding2,
  LucideCalendarCheck,
  LucideCar,
  LucideCheckCircle2,
  LucideClock,
  LucideMapPin,
  LucideMaximize2,
  LucideMessageCircle,
  LucideUser,
} from '@lucide/angular';
import {
  AppHttpError,
  AppointmentsService,
  AuthService,
  PropertiesService,
  Property,
  PropertyStatus,
} from '../../../core';
import {
  CurrencyClpPipe,
  OPERATION_LABELS,
  PROPERTY_STATUS_BADGE,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  PropertyMapComponent,
  VISIT_TIME_SLOTS,
  buildWhatsAppUrl,
  resolveUploadUrl,
} from '../../../shared';

@Component({
  selector: 'app-property-detail',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    CurrencyClpPipe,
    PropertyMapComponent,
    LucideArrowLeft,
    LucideMapPin,
    LucideBedDouble,
    LucideBath,
    LucideCar,
    LucideMaximize2,
    LucideBuilding2,
    LucideCalendarCheck,
    LucideClock,
    LucideCheckCircle2,
    LucideMessageCircle,
    LucideUser,
  ],
  templateUrl: './property-detail.component.html',
})
export class PropertyDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly propertiesService = inject(PropertiesService);
  private readonly appointmentsService = inject(AppointmentsService);
  readonly auth = inject(AuthService);

  readonly property = signal<Property | null>(null);
  readonly loading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);
  readonly selectedImageUrl = signal<string | null>(null);

  // Estado de agendamiento de visita (solo CLIENT)
  readonly minDate = new Date().toISOString().split('T')[0];
  selectedDate = '';
  selectedTimeSlot = '';
  clientNotes = '';

  readonly availableSlots = signal<string[]>(VISIT_TIME_SLOTS);
  readonly loadingSlots = signal<boolean>(false);
  readonly submittingVisit = signal<boolean>(false);
  readonly visitSuccess = signal<string | null>(null);
  readonly visitError = signal<string | null>(null);

  readonly resolvedImages = computed(() => {
    const imgs = this.property()?.images ?? [];
    return [...imgs]
      .sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.sortOrder - b.sortOrder)
      .map((img) => ({
        ...img,
        fullUrl: resolveUploadUrl(img.url) ?? '',
      }));
  });

  readonly activePhoto = computed(
    () => this.selectedImageUrl() ?? this.resolvedImages()[0]?.fullUrl ?? null,
  );

  readonly operationLabel = computed(() => {
    const prop = this.property();
    return prop ? OPERATION_LABELS[prop.operation] : '';
  });

  readonly typeLabel = computed(() => {
    const prop = this.property();
    return prop ? PROPERTY_TYPE_LABELS[prop.type] : '';
  });

  readonly statusLabel = computed(() => {
    const prop = this.property();
    return prop ? PROPERTY_STATUS_LABELS[prop.status] : '';
  });

  readonly statusBadgeClass = computed(() => {
    const prop = this.property();
    return prop ? PROPERTY_STATUS_BADGE[prop.status] : '';
  });

  readonly isAvailableForVisit = computed(
    () => this.property()?.status === PropertyStatus.AVAILABLE,
  );

  readonly agentWhatsAppUrl = computed(() => {
    const prop = this.property();
    if (!prop?.agent?.phone) return null;
    const msg = `Hola ${prop.agent.firstName}, me interesa la propiedad ${prop.code} (${prop.title}).`;
    return buildWhatsAppUrl(prop.agent.phone, msg);
  });

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (!slug) {
      this.router.navigate(['/propiedades']);
      return;
    }

    this.propertiesService.getPropertyBySlug(slug).subscribe({
      next: (prop) => {
        this.property.set(prop);
        this.loading.set(false);
      },
      error: (err: AppHttpError) => {
        this.loading.set(false);
        this.errorMessage.set(err.message || 'No se encontró la propiedad solicitada.');
      },
    });
  }

  onDateChange(date: string): void {
    this.selectedDate = date;
    this.selectedTimeSlot = '';
    this.visitError.set(null);

    const prop = this.property();
    if (!prop || !date) return;

    this.loadingSlots.set(true);
    this.appointmentsService.getAvailableSlots(prop.id, date).subscribe({
      next: (res) => {
        this.availableSlots.set(res.availableSlots ?? VISIT_TIME_SLOTS);
        this.loadingSlots.set(false);
      },
      error: () => {
        this.availableSlots.set(VISIT_TIME_SLOTS);
        this.loadingSlots.set(false);
      },
    });
  }

  submitVisit(): void {
    const prop = this.property();
    if (!prop || !this.selectedDate || !this.selectedTimeSlot) return;

    this.submittingVisit.set(true);
    this.visitError.set(null);
    this.visitSuccess.set(null);

    this.appointmentsService
      .createAppointment({
        propertyId: prop.id,
        scheduledDate: this.selectedDate,
        timeSlot: this.selectedTimeSlot,
        clientNotes: this.clientNotes.trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.submittingVisit.set(false);
          this.visitSuccess.set(
            'Tu solicitud de visita fue enviada. Puedes revisarla en "Mis Visitas".',
          );
          this.selectedTimeSlot = '';
          this.clientNotes = '';
          this.onDateChange(this.selectedDate);
        },
        error: (err: AppHttpError) => {
          this.submittingVisit.set(false);
          this.visitError.set(err.message || 'No se pudo agendar la visita.');
        },
      });
  }
}
