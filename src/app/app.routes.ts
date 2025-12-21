import { Routes } from '@angular/router';
import { authGuard } from './auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./auth/login/login').then(m => m.Login) },
  { path: 'register', loadComponent: () => import('./auth/register/register').then(m => m.Register) },
  { path: 'forgot-password', loadComponent: () => import('./auth/forgot-password/forgot-password').then(m => m.ForgotPassword) },

  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/layouts/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./modules/dashboard/dashboard-home/dashboard-home').then(m => m.DashboardHomeComponent) },
      { path: 'organisations', loadComponent: () => import('./modules/organisation/organisation').then(m => m.OrganisationComponent) },
      { path: 'donateurs', loadComponent: () => import('./modules/donateur/donateur/donateur').then(m => m.DonateurComponent) },
      { path: 'projets', loadComponent: () => import('./modules/projets/projet/projet').then(m => m.ProjetComponent) },
      { path: 'profil', loadComponent: () => import('./modules/profil/profil').then(m => m.Profil) },
    ],
  },

  { path: '**', redirectTo: 'login' },
];