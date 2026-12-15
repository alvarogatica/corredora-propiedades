import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LucideBuilding2,
  LucideChevronLeft,
  LucideChevronRight,
  LucideRotateCcw,
  LucideSearch,
  LucideSlidersHorizontal,
} from '@lucide/angular';
import {
  AppHttpError,
  PropertiesService,
  Property,
  PropertyCurrency,
  PropertyFilterParams,
  PropertyOperation,
  PropertyType,
} from '../../../core';
import {
  CURRENCY_LABELS,
  OPERATION_LABELS,
  PROPERTY_TYPE_LABELS,
  PropertyCardComponent,
} from '../../../shared';

@Component({
  selector: 'app-properties-catalog',
  standalone: true,
  imports: [
    FormsModule,
    PropertyCardComponent,
    LucideSearch,
    LucideSlidersHorizontal,
    LucideRotateCcw,
    LucideBuilding2,
    LucideChevronLeft,
    LucideChevronRight,
  ],
  templateUrl: './properties-catalog.component.html',
})
export class PropertiesCatalogComponent implements OnInit {
  private readonly propertiesService = inject(PropertiesService);

  readonly properties = signal<Property[]>([]);
  readonly loading = signal<boolean>(true);
  readonly errorMessage = signal<string | null>(null);
  readonly showMobileFilters = signal<boolean>(false);

  readonly total = signal<number>(0);
  readonly page = signal<number>(1);
  readonly totalPages = signal<number>(1);
  readonly limit = 9;
  readonly skeletonItems = Array.from({ length: 6 }, (_, i) => i + 1);

  // Filtros enlazados al formulario
  search = '';
  operation: PropertyOperation | '' = '';
  type: PropertyType | '' = '';
  currency: PropertyCurrency | '' = '';
  commune = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  bedrooms: number | null = null;
  bathrooms: number | null = null;

  readonly operations = Object.values(PropertyOperation);
  readonly propertyTypes = Object.values(PropertyType);
  readonly currencies = Object.values(PropertyCurrency);

  readonly operationLabels = OPERATION_LABELS;
  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly currencyLabels = CURRENCY_LABELS;

  ngOnInit(): void {
    this.loadProperties(1);
  }

  loadProperties(targetPage = 1): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.page.set(targetPage);

    const params: PropertyFilterParams = {
      search: this.search.trim() || undefined,
      operation: this.operation || undefined,
      type: this.type || undefined,
      currency: this.currency || undefined,
      commune: this.commune.trim() || undefined,
      minPrice: this.minPrice,
      maxPrice: this.maxPrice,
      bedrooms: this.bedrooms,
      bathrooms: this.bathrooms,
      page: targetPage,
      limit: this.limit,
    };

    this.propertiesService.getPublicProperties(params).subscribe({
      next: (res: any) => {
        const list = Array.isArray(res) ? res : (res?.data ?? res?.items ?? []);
        const totalItems = res?.meta?.total ?? res?.total ?? list.length;
        const pages = res?.meta?.totalPages ?? res?.totalPages ?? Math.ceil(totalItems / this.limit);

        this.properties.set(list);
        this.total.set(totalItems);
        this.totalPages.set(Math.max(1, pages || 1));
        this.loading.set(false);
      },
      error: (err: AppHttpError) => {
        this.loading.set(false);
        this.errorMessage.set(err.message || 'No se pudieron cargar las propiedades.');
      },
    });
  }

  applyFilters(): void {
    this.showMobileFilters.set(false);
    this.loadProperties(1);
  }

  resetFilters(): void {
    this.search = '';
    this.operation = '';
    this.type = '';
    this.currency = '';
    this.commune = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.bedrooms = null;
    this.bathrooms = null;
    this.loadProperties(1);
  }

  changePage(nextPage: number): void {
    if (nextPage < 1 || nextPage > this.totalPages() || nextPage === this.page()) {
      return;
    }
    this.loadProperties(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
