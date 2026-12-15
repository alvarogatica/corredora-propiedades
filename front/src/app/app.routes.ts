import { Routes } from '@angular/router';
import { guestGuard } from './core';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { ErrorPageComponent } from './features/error/error-page.component';
import { AgentsListComponent } from './features/public/agents-list/agents-list.component';
import { HomeComponent } from './features/public/home/home.component';
import { PropertiesCatalogComponent } from './features/public/properties-catalog/properties-catalog.component';
import { PropertyDetailComponent } from './features/public/property-detail/property-detail.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    title: 'Inicio | Inmobiliaria XXXXXX',
  },
  {
    path: 'propiedades',
    component: PropertiesCatalogComponent,
    title: 'Propiedades | Inmobiliaria XXXXXX',
  },
  {
    path: 'propiedad/:slug',
    component: PropertyDetailComponent,
    title: 'Detalle de Propiedad | Inmobiliaria XXXXXX',
  },
  {
    path: 'corredores',
    component: AgentsListComponent,
    title: 'Corredores | Inmobiliaria XXXXXX',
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
