import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideBuilding2,
  LucideMail,
  LucideMapPin,
  LucidePhone,
} from '@lucide/angular';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, LucideBuilding2, LucideMapPin, LucidePhone, LucideMail],
  template: `
    <footer class="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <!-- Marca -->
          <div>
            <a routerLink="/" class="inline-flex items-center gap-2.5 text-white font-semibold text-lg">
              <span class="p-2 rounded-lg bg-sky-600/20 text-sky-400 border border-sky-500/30">
                <svg lucideBuilding2 class="w-5 h-5"></svg>
              </span>
              <span>Inmobiliaria <span class="text-sky-400">XXXXXX</span></span>
            </a>
            <p class="mt-3 text-sm text-slate-400 leading-relaxed max-w-sm">
              Donde puedes encontrar lo que buscas con tan solo un clic. Asesoría profesional en venta y arriendo de propiedades en Chile.
            </p>
          </div>

          <!-- Navegación -->
          <div>
            <h3 class="text-sm font-semibold uppercase tracking-wider text-white">Explorar</h3>
            <ul class="mt-3 space-y-2 text-sm">
              <li>
                <a routerLink="/" class="hover:text-white transition-colors">Inicio</a>
              </li>
              <li>
                <a routerLink="/propiedades" class="hover:text-white transition-colors">Catálogo de Propiedades</a>
              </li>
              <li>
                <a routerLink="/corredores" class="hover:text-white transition-colors">Nuestros Corredores</a>
              </li>
              <li>
                <a routerLink="/login" class="hover:text-white transition-colors">Acceso Clientes y Equipo</a>
              </li>
            </ul>
          </div>

          <!-- Contacto y Redes -->
          <div>
            <h3 class="text-sm font-semibold uppercase tracking-wider text-white">Contacto</h3>
            <ul class="mt-3 space-y-2.5 text-sm text-slate-400">
              <li class="flex items-center gap-2">
                <svg lucideMapPin class="w-4 h-4 text-sky-400 shrink-0"></svg>
                <span>Atención en todo Chile</span>
              </li>
              <li class="flex items-center gap-2">
                <svg lucidePhone class="w-4 h-4 text-sky-400 shrink-0"></svg>
                <span>+56 9 1234 5678</span>
              </li>
              <li class="flex items-center gap-2">
                <svg lucideMail class="w-4 h-4 text-sky-400 shrink-0"></svg>
                <span>contacto&#64;inmobiliaria.cl</span>
              </li>
            </ul>

            <div class="mt-5 flex items-center gap-3">
              <a
                href="#"
                aria-label="Instagram"
                class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
              >
                Instagram
              </a>
              <a
                href="#"
                aria-label="Facebook"
                class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
              >
                Facebook
              </a>
              <a
                href="#"
                aria-label="LinkedIn"
                class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        <div class="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {{ currentYear }} Inmobiliaria XXXXXX. Todos los derechos reservados.</p>
          <p>Plataforma de Gestión Inmobiliaria · Chile</p>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly currentYear = new Date().getFullYear();
}
