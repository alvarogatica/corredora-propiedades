import { Routes } from '@angular/router';
import { guestGuard } from './core';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { ErrorPageComponent } from './features/error/error-page.component';
import { HomeComponent } from './features/public/home/home.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    title: 'Inicio | Inmobiliaria XXXXXX',
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    component: LoginComponent,
    title: 'Ingresar | Inmobiliaria XXXXXX',
  },
  {
    path: 'registro',
    canActivate: [guestGuard],
    component: RegisterComponent,
    title: 'Registrarse | Inmobiliaria XXXXXX',
  },
  {
    path: 'error',
    component: ErrorPageComponent,
    title: 'Error | Inmobiliaria XXXXXX',
  },
  {
    path: '**',
    component: ErrorPageComponent,
    title: 'Página no encontrada | Inmobiliaria XXXXXX',
  },
];
