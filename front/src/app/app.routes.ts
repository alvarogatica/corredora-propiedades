import { Routes } from '@angular/router';
import { ErrorPageComponent } from './features/error/error-page.component';

export const routes: Routes = [
  {
    path: 'error',
    component: ErrorPageComponent,
    title: 'Error | Inmobiliaria',
  },
  {
    path: '**',
    component: ErrorPageComponent,
    title: 'Página no encontrada | Inmobiliaria',
  },
];
