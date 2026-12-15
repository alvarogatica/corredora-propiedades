import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideAlertTriangle, LucideHome, LucideRefreshCw, LucideSearch } from '@lucide/angular';

@Component({
  selector: 'app-error-page',
  standalone: true,
  imports: [RouterLink, LucideAlertTriangle, LucideHome, LucideSearch, LucideRefreshCw],
  template: `
    <section class="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <div class="max-w-lg w-full bg-white rounded-2xl border border-slate-200 shadow-xs p-8 text-center">
        <div class="mx-auto w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
          <svg lucideAlertTriangle class="w-7 h-7"></svg>
        </div>

        <p class="mt-5 text-xs font-bold uppercase tracking-widest text-sky-700">
          {{ isUnexpectedError() ? 'Error de aplicación' : 'Error 404' }}
        </p>

        <h1 class="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
          {{
            isUnexpectedError()
              ? 'Algo salió mal al cargar la página'
              : 'No encontramos la página que buscas'
          }}
        </h1>

        <p class="mt-3 text-sm text-slate-600 leading-relaxed">
          {{
            isUnexpectedError()
              ? 'Ocurrió un problema inesperado o temporal de conexión. Puedes reintentar o volver al catálogo de propiedades.'
              : 'El enlace puede haber cambiado o la propiedad ya no se encuentra disponible en nuestro catálogo.'
          }}
        </p>

        <div class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          @if (isUnexpectedError()) {
            <button
              type="button"
              (click)="reloadPage()"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
            >
              <svg lucideRefreshCw class="w-4 h-4"></svg>
              Reintentar
            </button>
          }

          <a
            routerLink="/propiedades"
            class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
          >
            <svg lucideSearch class="w-4 h-4"></svg>
            Ver Propiedades
          </a>

          <a
            routerLink="/"
            class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors"
          >
            <svg lucideHome class="w-4 h-4"></svg>
            Ir al Inicio
          </a>
        </div>
      </div>
    </section>
  `,
})
export class ErrorPageComponent {
  private readonly route = inject(ActivatedRoute);

  readonly isUnexpectedError = computed(
    () => this.route.snapshot.queryParamMap.get('reason') === 'unexpected',
  );

  reloadPage(): void {
    window.location.href = '/';
  }
}
