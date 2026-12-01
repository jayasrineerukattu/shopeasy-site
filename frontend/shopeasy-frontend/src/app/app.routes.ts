import { Routes } from '@angular/router';

import {
  HomeComponent,
  RegisterComponent,
  LoginComponent,
  ProductListComponent,
  ProductFormComponent,
  AdminDashboardComponent,
  UserDashboardComponent,
  CartComponent
} from './components/pages';

import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { userGuard } from './guards/user.guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },

  {
    path: 'home',
    component: HomeComponent
  },

  {
    path: 'register',
    component: RegisterComponent
  },

  {
    path: 'login',
    component: LoginComponent
  },

  {
    path: 'products',
    component: ProductListComponent,
    canActivate: [authGuard]
  },

  {
    path: 'admin',
    component: AdminDashboardComponent,
    canActivate: [authGuard, adminGuard]
  },

  {
    path: 'admin/products/new',
    component: ProductFormComponent,
    canActivate: [authGuard, adminGuard]
  },

  {
    path: 'admin/products/edit/:id',
    component: ProductFormComponent,
    canActivate: [authGuard, adminGuard]
  },

  {
    path: 'user',
    component: UserDashboardComponent,
    canActivate: [authGuard, userGuard]
  },

  {
    path: 'cart',
    component: CartComponent,
    canActivate: [authGuard]
  },

  {
    path: '**',
    redirectTo: 'home'
  }
];
