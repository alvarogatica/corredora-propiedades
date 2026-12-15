import { Component, OnInit, inject, signal } from '@angular/core';
import { LucideUsers } from '@lucide/angular';
import { AppHttpError, User, UsersService } from '../../../core';
import { AgentCardComponent } from '../../../shared';

@Component({
  selector: 'app-agents-list',
  standalone: true,
  imports: [AgentCardComponent, LucideUsers],
  template: `
    <section class="bg-slate-900 text-white py-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 class="text-2xl sm:text-3xl font-bold">Nuestros Corredores</h1>
        <p class="mt-2 text-sm text-slate-300">
          Conoce al equipo profesional que te acompañará en la compra, venta o arriendo de tu propiedad.
        </p>
      </div>
    </section>

    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      @if (loading()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (item of skeletonItems; track item) {
            <div class="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse flex flex-col items-center space-y-3">
              <div class="w-20 h-20 rounded-full bg-slate-200"></div>
              <div class="h-4 bg-slate-200 rounded w-1/2"></div>
              <div class="h-3 bg-slate-200 rounded w-2/3"></div>
              <div class="h-9 bg-slate-200 rounded-xl w-full mt-2"></div>
            </div>
          }
        </div>
      } @else if (errorMessage()) {
        <div class="bg-white rounded-2xl border border-rose-200 p-8 text-center">
          <p class="text-sm font-semibold text-rose-700">{{ errorMessage() }}</p>
          <button
            type="button"
            (click)="loadAgents()"
            class="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
          >
            Reintentar
          </button>
        </div>
      } @else if (agents().length === 0) {
        <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div class="mx-auto w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
            <svg lucideUsers class="w-6 h-6"></svg>
          </div>
          <h3 class="mt-4 text-base font-bold text-slate-900">Aún no hay corredores publicados</h3>
          <p class="mt-1.5 text-sm text-slate-600">
            Pronto podrás conocer aquí a nuestros ejecutivos asignados.
          </p>
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (agent of agents(); track agent.id) {
            <app-agent-card [agent]="agent" />
          }
        </div>
      }
    </section>
  `,
})
export class AgentsListComponent implements OnInit {
  private readonly usersService = inject(UsersService);

  readonly agents = signal<Partial<User>[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly skeletonItems = Array.from({ length: 4 }, (_, i) => i + 1);

  ngOnInit(): void {
    this.loadAgents();
  }

  loadAgents(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.usersService.getPublicAgents().subscribe({
      next: (data) => {
        this.agents.set(data);
        this.loading.set(false);
      },
      error: (err: AppHttpError) => {
        this.loading.set(false);
        this.errorMessage.set(err.message || 'No se pudo cargar el listado de corredores.');
      },
    });
  }
}
