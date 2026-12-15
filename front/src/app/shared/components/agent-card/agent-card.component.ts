import { Component, computed, input } from '@angular/core';
import { LucideMail, LucideMessageCircle, LucidePhone } from '@lucide/angular';
import { User } from '../../../core';
import { buildWhatsAppUrl, resolveUploadUrl } from '../../utils';

@Component({
  selector: 'app-agent-card',
  standalone: true,
  imports: [LucideMail, LucidePhone, LucideMessageCircle],
  template: `
    <article class="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 flex flex-col items-center text-center hover:shadow-md transition-shadow">
      @if (avatarUrl()) {
        <img
          [src]="avatarUrl()"
          [alt]="fullName()"
          class="w-20 h-20 rounded-full object-cover border-2 border-sky-100 shadow-xs"
        />
      } @else {
        <div class="w-20 h-20 rounded-full bg-slate-900 text-sky-400 font-bold text-xl flex items-center justify-center">
          {{ initials() }}
        </div>
      }

      <h3 class="mt-4 text-base font-bold text-slate-900">{{ fullName() }}</h3>
      <span class="mt-1 inline-block px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold">
        Corredor de Propiedades
      </span>

      <div class="mt-4 w-full pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
        @if (agent().email) {
          <p class="flex items-center justify-center gap-1.5 truncate">
            <svg lucideMail class="w-3.5 h-3.5 text-slate-400 shrink-0"></svg>
            <span class="truncate">{{ agent().email }}</span>
          </p>
        }
        @if (agent().phone) {
          <p class="flex items-center justify-center gap-1.5">
            <svg lucidePhone class="w-3.5 h-3.5 text-slate-400 shrink-0"></svg>
            <span>{{ agent().phone }}</span>
          </p>
        }
      </div>

      @if (whatsAppUrl()) {
        <a
          [href]="whatsAppUrl()"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
        >
          <svg lucideMessageCircle class="w-4 h-4"></svg>
          <span>Contactar por WhatsApp</span>
        </a>
      }
    </article>
  `,
})
export class AgentCardComponent {
  readonly agent = input.required<Partial<User>>();

  readonly fullName = computed(() =>
    `${this.agent().firstName ?? ''} ${this.agent().lastName ?? ''}`.trim(),
  );

  readonly initials = computed(() => {
    const f = this.agent().firstName?.charAt(0) ?? 'C';
    const l = this.agent().lastName?.charAt(0) ?? '';
    return `${f}${l}`.toUpperCase();
  });

  readonly avatarUrl = computed(() => resolveUploadUrl(this.agent().avatarUrl));

  readonly whatsAppUrl = computed(() => {
    const phone = this.agent().phone;
    if (!phone) return null;
    return buildWhatsAppUrl(
      phone,
      `Hola ${this.agent().firstName}, me gustaría asesoría sobre propiedades disponibles.`,
    );
  });
}
