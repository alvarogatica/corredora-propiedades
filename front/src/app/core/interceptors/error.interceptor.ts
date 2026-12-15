import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export interface AppHttpError {
  status: number;
  message: string;
  originalError: HttpErrorResponse;
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let friendlyMessage = 'Ocurrió un error inesperado. Intenta nuevamente.';

      if (error.status === 0) {
        friendlyMessage =
          'No se pudo conectar con el servidor. Verifica tu conexión a internet o intenta más tarde.';
      } else if (error.status === 401) {
        const isAuthEndpoint =
          req.url.includes('/auth/login') || req.url.includes('/auth/register');

        if (!isAuthEndpoint) {
          authService.logout(true);
          friendlyMessage = 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.';
        } else {
          friendlyMessage = extractBackendMessage(error) ?? 'Credenciales inválidas.';
        }
      } else if (error.status === 403) {
        friendlyMessage =
          extractBackendMessage(error) ?? 'No tienes permisos para realizar esta acción.';
        router.navigate(['/']);
      } else if (error.status === 404) {
        friendlyMessage = extractBackendMessage(error) ?? 'El recurso solicitado no fue encontrado.';
      } else if (error.status >= 500) {
        friendlyMessage =
          'El servidor presentó un problema interno. Por favor, intenta en unos momentos.';
      } else {
        friendlyMessage = extractBackendMessage(error) ?? friendlyMessage;
      }

      const appError: AppHttpError = {
        status: error.status,
        message: friendlyMessage,
        originalError: error,
      };

      return throwError(() => appError);
    }),
  );
};

function extractBackendMessage(error: HttpErrorResponse): string | null {
  const backendMsg = error.error?.message;
  if (Array.isArray(backendMsg) && backendMsg.length > 0) {
    return backendMsg[0];
  }
  if (typeof backendMsg === 'string' && backendMsg.trim().length > 0) {
    return backendMsg;
  }
  return null;
}
