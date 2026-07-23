import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
    title: 'WASD — Enter the Game Layer'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
    title: 'WASD — Sign In'
  },
  {
    path: 'signup',
    loadComponent: () => import('./features/auth/signup/signup.component').then(m => m.SignupComponent),
    title: 'WASD — Register'
  },
  {
    path: 'store',
    loadComponent: () => import('./features/store/store.component').then(m => m.StoreComponent),
    title: 'WASD — Store'
  },
  {
    path: 'library',
    canActivate: [authGuard],
    loadComponent: () => import('./features/library/library.component').then(m => m.LibraryComponent),
    title: 'WASD — Library'
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent),
    title: 'WASD — Profile Settings'
  },
  {
    path: 'publisher',
    canActivate: [authGuard, roleGuard(['Publisher', 'Admin'])],
    loadComponent: () => import('./features/publisher/publisher.component').then(m => m.PublisherComponent),
    title: 'WASD — Publisher Studio'
  },
  {
    path: 'mod',
    canActivate: [authGuard, roleGuard(['Mod', 'Admin'])],
    loadComponent: () => import('./features/mod/mod.component').then(m => m.ModComponent),
    title: 'WASD — Mod Portal'
  },
  {
    path: 'support',
    canActivate: [authGuard],
    loadComponent: () => import('./features/support/support.component').then(m => m.SupportComponent),
    title: 'WASD — Customer Support & Complaints'
  },
  {
    path: 'support/my-tickets',
    canActivate: [authGuard],
    loadComponent: () => import('./features/support/support.component').then(m => m.SupportComponent),
    title: 'WASD — My Support Complaints'
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['Admin'])],
    loadComponent: () => import('./features/admin/admin.component').then(m => m.AdminComponent),
    title: 'WASD — Admin Panel'
  },
  {
    path: '**',
    redirectTo: 'store'
  }
];
