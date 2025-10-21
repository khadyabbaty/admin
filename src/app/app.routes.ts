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
      {
        path: 'projets',
        children: [
          { path: '', loadComponent: () => import('./modules/projets/liste-projets/liste-projets').then(m => m.ListeProjetsComponent) },
          { path: 'detail-projet/:id', loadComponent: () => import('./modules/projets/detail-projet/detail-projet').then(m => m.DetailProjetComponent) },
        ],
      },
      { path: 'profil', loadComponent: () => import('./modules/profil/profil').then(m => m.Profil) },
    ],
  },

  { path: '**', redirectTo: 'login' },
];
