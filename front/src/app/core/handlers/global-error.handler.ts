import { ErrorHandler, Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private readonly router = inject(Router);

  handleError(error: unknown): void {
    console.error('[Corredora Error Boundary]:', error);

    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('ChunkLoadError') || message.includes('Loading chunk')) {
      window.location.reload();
      return;
    }

    if (!this.router.url.startsWith('/error')) {
      this.router.navigate(['/error'], {
        queryParams: { reason: 'unexpected' },
      });
    }
  }
}
