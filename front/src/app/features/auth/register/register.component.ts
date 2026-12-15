import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  LucideAlertCircle,
  LucideBuilding2,
  LucideEye,
  LucideEyeOff,
  LucideLock,
  LucideMail,
  LucidePhone,
  LucideUser,
  LucideUserPlus,
} from '@lucide/angular';
import { AppHttpError, AuthService } from '../../../core';
import { isValidChileanMobile, normalizeChileanPhone } from '../../../shared';

function chileanPhoneValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (!value) return null;
  return isValidChileanMobile(value) ? null : { invalidChileanPhone: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideBuilding2,
    LucideUser,
    LucideMail,
    LucidePhone,
    LucideLock,
    LucideUserPlus,
    LucideEye,
    LucideEyeOff,
    LucideAlertCircle,
  ],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showPassword = signal(false);

  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, chileanPhoneValidator]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      phone: normalizeChileanPhone(raw.phone),
    };

    this.authService.register(payload).subscribe({
      next: () => {
        this.loading.set(false);
        this.authService.redirectByRole();
      },
      error: (err: AppHttpError) => {
        this.loading.set(false);
        this.errorMessage.set(err.message || 'No se pudo completar el registro.');
      },
    });
  }
}
