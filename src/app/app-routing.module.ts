// import { Routes } from '@angular/router';

// export const routes: Routes = [
//   {
//     path: '',
//     loadComponent: () =>
//       import('./shared/layouts/admin-layout/admin-layout.component')
//         .then(m => m.AdminLayoutComponent),
//     children: [
//       {
//         path: 'dashboard',
//         loadComponent: () =>
//           import('./modules/dashboard/dashboard-home/dashboard-home')
//             .then(m => m.DashboardHomeComponent),
//       },
//       {
//         path: 'organisations',
//         loadComponent: () =>
//           import('./modules/organisation/organisation')
//             .then(m => m.OrganisationComponent),
//       },
//       {
//         path: 'donateurs',
//         loadComponent: () =>
//           import('./modules/donateur/donateur/donateur')
//             .then(m => m.DonateurComponent),
//       },
//       {
//         path: 'projets',
//         children: [
//           {
//             path: 'detail-projet/:id',
//             loadComponent: () =>
//               import('./modules/projets/detail-projet/detail-projet')
//                 .then(m => m.DetailProjetComponent),
//           },
//           {
//             path: '',
//             loadComponent: () =>
//               import('./modules/projets/liste-projets/liste-projets')
//                 .then(m => m.ListeProjetsComponent),
//           },
//         ]
//       },
//       { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
//     ]
//   },

//   // fallback
//   { path: '**', redirectTo: 'dashboard' }
// ];
