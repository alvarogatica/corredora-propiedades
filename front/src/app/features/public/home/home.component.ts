import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideBuilding2,
  LucideCalendarCheck,
  LucideMapPin,
  LucideSearch,
  LucideShieldCheck,
} from '@lucide/angular';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    LucideBuilding2,
    LucideSearch,
    LucideCalendarCheck,
    LucideMapPin,
    LucideShieldCheck,
    LucideArrowRight,
  ],
  templateUrl: './home.component.html',
})
export class HomeComponent {}
