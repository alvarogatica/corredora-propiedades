import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideArrowUpRight,
  LucideBath,
  LucideBedDouble,
  LucideBuilding2,
  LucideCar,
  LucideMapPin,
  LucideMaximize2,
} from '@lucide/angular';
import { Property } from '../../../core';
import { CurrencyClpPipe } from '../../pipes';
import {
  OPERATION_LABELS,
  PROPERTY_STATUS_BADGE,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  getPropertyCoverUrl,
} from '../../utils';

@Component({
  selector: 'app-property-card',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyClpPipe,
    LucideMapPin,
    LucideBedDouble,
    LucideBath,
    LucideCar,
    LucideMaximize2,
    LucideArrowUpRight,
    LucideBuilding2,
  ],
  templateUrl: './property-card.component.html',
})
export class PropertyCardComponent {
  readonly property = input.required<Property>();

  readonly coverUrl = computed(() => getPropertyCoverUrl(this.property().images));
  readonly operationLabel = computed(() => OPERATION_LABELS[this.property().operation]);
  readonly typeLabel = computed(() => PROPERTY_TYPE_LABELS[this.property().type]);
  readonly statusLabel = computed(() => PROPERTY_STATUS_LABELS[this.property().status]);
  readonly statusBadgeClass = computed(() => PROPERTY_STATUS_BADGE[this.property().status]);
}
