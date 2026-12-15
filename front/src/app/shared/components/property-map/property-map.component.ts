import {
  AfterViewInit,
  Component,
  ElementRef,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
  computed,
  input,
  output,
} from '@angular/core';
import { LucideExternalLink, LucideMapPin } from '@lucide/angular';
import * as L from 'leaflet';
import { buildGoogleMapsUrl } from '../../utils';

export interface MapCoordinates {
  latitude: number;
  longitude: number;
}

@Component({
  selector: 'app-property-map',
  standalone: true,
  imports: [LucideExternalLink, LucideMapPin],
  templateUrl: './property-map.component.html',
})
export class PropertyMapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;

  readonly latitude = input<number | null>(null);
  readonly longitude = input<number | null>(null);
  readonly address = input<string>('');
  readonly interactive = input<boolean>(false);
  readonly heightClass = input<string>('h-72');

  readonly coordinatesChange = output<MapCoordinates>();

  readonly googleMapsUrl = computed(() =>
    buildGoogleMapsUrl(this.latitude(), this.longitude(), this.address()),
  );

  readonly hasCoordinates = computed(() => this.latitude() !== null && this.longitude() !== null);

  private map: L.Map | null = null;
  private marker: L.Marker | null = null;

  // Centro por defecto en Chile (Los Ángeles, Biobío) si aún no hay coordenadas
  private readonly defaultLat = -37.4697;
  private readonly defaultLng = -72.3537;

  private readonly customPinIcon = L.divIcon({
    className: 'custom-leaflet-pin',
    html: `<div style="width:28px;height:28px;background:#0284c7;border:3px solid #ffffff;border-radius:9999px;box-shadow:0 4px 10px rgba(15,23,42,0.35);"></div>`,
    iconSize: L.point(28, 28),
    iconAnchor: L.point(14, 14),
  });

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map) return;
    if (changes['latitude'] || changes['longitude']) {
      this.syncMarkerFromInputs();
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private initMap(): void {
    const lat = this.latitude() ?? this.defaultLat;
    const lng = this.longitude() ?? this.defaultLng;
    const zoom = this.hasCoordinates() ? 15 : 13;

    this.map = L.map(this.mapContainer.nativeElement, {
      center: [lat, lng],
      zoom,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    if (this.hasCoordinates() || this.interactive()) {
      this.placeOrMoveMarker(lat, lng);
    }

    if (this.interactive()) {
      this.map.on('click', (event: L.LeafletMouseEvent) => {
        const nextLat = Number(event.latlng.lat.toFixed(6));
        const nextLng = Number(event.latlng.lng.toFixed(6));
        this.placeOrMoveMarker(nextLat, nextLng);
        this.coordinatesChange.emit({ latitude: nextLat, longitude: nextLng });
      });
    }

    setTimeout(() => this.map?.invalidateSize(), 100);
  }

  private syncMarkerFromInputs(): void {
    if (!this.map) return;
    const lat = this.latitude();
    const lng = this.longitude();
    if (lat !== null && lng !== null) {
      this.placeOrMoveMarker(lat, lng);
      this.map.setView([lat, lng], 15);
    }
  }

  private placeOrMoveMarker(lat: number, lng: number): void {
    if (!this.map) return;

    if (this.marker) {
      this.marker.setLatLng([lat, lng]);
    } else {
      this.marker = L.marker([lat, lng], {
        icon: this.customPinIcon,
        draggable: this.interactive(),
      }).addTo(this.map);

      if (this.interactive()) {
        this.marker.on('dragend', () => {
          const pos = this.marker?.getLatLng();
          if (pos) {
            const nextLat = Number(pos.lat.toFixed(6));
            const nextLng = Number(pos.lng.toFixed(6));
            this.coordinatesChange.emit({ latitude: nextLat, longitude: nextLng });
          }
        });
      }
    }
  }
}
