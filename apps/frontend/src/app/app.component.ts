import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';
import { CartService } from './cart.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" routerLink="/" aria-label="Accueil Boutique">
          <span class="brand-mark">B</span>
          <span>Boutique</span>
        </a>
        <nav class="main-nav" aria-label="Navigation principale">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Catalogue</a>
          <a routerLink="/assistant" routerLinkActive="active">Assistant</a>
          @if (auth.user()) {
            <a routerLink="/orders" routerLinkActive="active">Commandes</a>
            @if (auth.user()?.role === 'admin') {
              <a routerLink="/admin/products" routerLinkActive="active">Admin</a>
            }
          }
        </nav>
        <div class="header-actions">
          <a class="icon-button cart-button" routerLink="/cart" aria-label="Voir le panier">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 1.9-1.4L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
            @if (cart.count() > 0) { <span class="cart-count">{{ cart.count() }}</span> }
          </a>
          @if (auth.user()) {
            <button class="avatar" type="button" title="Se déconnecter" (click)="auth.logout()">
              {{ auth.user()?.name?.charAt(0)?.toUpperCase() }}
            </button>
          } @else {
            <a class="login-link" routerLink="/login">Se connecter</a>
          }
        </div>
      </div>
    </header>
    <main>
      <router-outlet />
    </main>
  `,
  styles: [`
    .site-header {
      position: sticky;
      z-index: 20;
      top: 0;
      border-bottom: 1px solid rgba(232,228,218,.9);
      background: rgba(247,245,239,.94);
      backdrop-filter: blur(14px);
    }
    .header-inner {
      display: grid;
      grid-template-columns: 180px 1fr auto;
      align-items: center;
      height: 72px;
    }
    .brand { display: flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 900; }
    .main-nav { display: flex; justify-content: center; gap: 28px; }
    .main-nav a { position: relative; color: var(--muted); font-size: 14px; font-weight: 700; }
    .main-nav a.active { color: var(--ink); }
    .main-nav a.active::after {
      content: "";
      position: absolute;
      right: 0; bottom: -24px; left: 0;
      height: 3px;
      border-radius: 3px;
      background: var(--brand);
    }
    .header-actions { display: flex; align-items: center; gap: 10px; }
    .cart-button { position: relative; border-radius: 50%; }
    .cart-button svg { width: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .cart-count { position: absolute; top: -4px; right: -4px; min-width: 18px; height: 18px; display: grid; place-items: center; border: 2px solid var(--cream); border-radius: 99px; background: var(--brand); color: white; font-size: 10px; font-weight: 900; }
    .login-link { min-height: 42px; display: grid; place-items: center; border-radius: 10px; background: var(--navy); color: white; padding: 0 15px; font-size: 13px; font-weight: 800; }
    .avatar { width: 42px; height: 42px; border: 0; border-radius: 50%; background: #dde9df; color: #254c38; font-weight: 900; }
    @media (max-width: 720px) {
      .header-inner { grid-template-columns: 1fr auto; height: 68px; }
      .brand > span:last-child { display: none; }
      .main-nav { position: fixed; right: 0; bottom: 0; left: 0; z-index: 30; height: 58px; justify-content: space-around; border-top: 1px solid var(--line); background: white; gap: 4px; padding: 0 8px; }
      .main-nav a { display: grid; place-items: center; }
      .main-nav a.active::after { display: none; }
      .login-link { display: none; }
    }
  `]
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
}
