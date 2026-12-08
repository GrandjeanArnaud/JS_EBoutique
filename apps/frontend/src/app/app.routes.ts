import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './guards';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/catalogue.component').then(m => m.CatalogueComponent) },
  { path: 'products/:id', loadComponent: () => import('./pages/product.component').then(m => m.ProductComponent) },
  { path: 'login', loadComponent: () => import('./pages/auth.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./pages/auth.component').then(m => m.RegisterComponent) },
  { path: 'cart', loadComponent: () => import('./pages/cart.component').then(m => m.CartComponent) },
  { path: 'orders', canActivate: [authGuard], loadComponent: () => import('./pages/orders.component').then(m => m.OrdersComponent) },
  { path: 'admin/products', canActivate: [adminGuard], loadComponent: () => import('./pages/admin-products.component').then(m => m.AdminProductsComponent) },
  { path: 'admin/orders', canActivate: [adminGuard], loadComponent: () => import('./pages/admin-orders.component').then(m => m.AdminOrdersComponent) },
  { path: 'assistant', loadComponent: () => import('./pages/assistant.component').then(m => m.AssistantComponent) },
  { path: '**', redirectTo: '' }
];
