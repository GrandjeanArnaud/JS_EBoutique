import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { CartService } from '../cart.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-heading">
      <div class="container">
        <p class="eyebrow">Votre sélection</p>
        <h1>Votre panier<span>.</span></h1>
        <p>Un dernier regard avant de vous faire plaisir.</p>
      </div>
    </section>
    <section class="container cart-layout">
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      @if (cart.items().length === 0) {
        <div class="empty-cart">
          <div class="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 1.9-1.4L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
          </div>
          <h2>Votre panier attend sa première trouvaille</h2>
          <p>Explorez notre sélection et ajoutez-y ce qui vous plaît.</p>
          <a class="primary-button" routerLink="/">Découvrir le catalogue <span>→</span></a>
        </div>
      } @else {
        <div class="cart-items">
          <div class="cart-title-row">
            <h2>Articles <span>({{ cart.count() }})</span></h2>
            <a routerLink="/">Continuer mes achats</a>
          </div>
          @for (item of cart.items(); track item.product_id) {
            <article class="cart-item">
              <div class="item-art" aria-hidden="true">{{ item.name.charAt(0) }}</div>
              <div class="item-main">
                <h3>{{ item.name }}</h3>
                <p>Disponible — expédition sous 2 à 4 jours ouvrés</p>
                <div class="quantity-control" aria-label="Quantité">
                  <button type="button" [attr.aria-label]="'Retirer une unité de ' + item.name"
                    (click)="cart.setQuantity(item.product_id, item.quantity - 1)">−</button>
                  <span>{{ item.quantity }}</span>
                  <button type="button" [attr.aria-label]="'Ajouter une unité de ' + item.name"
                    (click)="cart.setQuantity(item.product_id, item.quantity + 1)">+</button>
                </div>
              </div>
              <div class="item-side">
                <strong>{{ formatPrice(item.price_cents * item.quantity) }}</strong>
                <button class="remove-button" type="button" (click)="cart.remove(item.product_id)">Retirer</button>
              </div>
            </article>
          }
        </div>
        <aside class="summary-card">
          <p class="eyebrow">Récapitulatif</p>
          <h2>Votre commande</h2>
          <div class="summary-line"><span>Sous-total</span><strong>{{ formatPrice(cart.total()) }}</strong></div>
          <div class="summary-line"><span>Livraison</span><strong class="free-shipping">Offerte</strong></div>
          <div class="summary-total"><span>Total TTC</span><strong>{{ formatPrice(cart.total()) }}</strong></div>
          @if (!auth.user()) {
            <p class="signin-note">Connectez-vous pour finaliser votre commande.</p>
            <a class="primary-button checkout-button" routerLink="/login">Se connecter <span>→</span></a>
          } @else {
            <button class="primary-button checkout-button" type="button" [disabled]="submitting()" (click)="order()">
              {{ submitting() ? 'Commande en cours…' : 'Confirmer la commande' }} <span>→</span>
            </button>
          }
          <p class="secure-note"><span>✓</span> Paiement sécurisé · Retours sous 30 jours</p>
        </aside>
      }
    </section>
  `,
  styles: [`
    .page-heading { padding: 42px 0 32px; border-bottom: 1px solid var(--line); background: #ece7dc; }
    .page-heading .eyebrow { margin: 0 0 7px; }
    h1 { margin: 0; font-family: Georgia,serif; font-size: clamp(42px,5vw,58px); letter-spacing: -.04em; }
    h1 span { color: var(--brand); }
    .page-heading p:last-child { margin: 8px 0 0; color: var(--muted); }
    .cart-layout { display: grid; grid-template-columns: minmax(0,1fr) 350px; align-items: start; gap: 38px; padding-top: 40px; padding-bottom: 80px; }
    .empty-cart { grid-column: 1/-1; display: flex; flex-direction: column; align-items: center; padding: 54px 20px 70px; text-align: center; }
    .empty-icon { display: grid; place-items: center; width: 82px; height: 82px; border-radius: 50%; background: #ece7dc; color: var(--brand); }
    .empty-icon svg { width: 34px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    .empty-cart h2 { margin: 22px 0 7px; font-family: Georgia,serif; font-size: 30px; letter-spacing: -.02em; }
    .empty-cart p { margin: 0 0 22px; color: var(--muted); }
    .empty-cart .primary-button { display: inline-flex; align-items: center; gap: 12px; }
    .cart-title-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
    .cart-title-row h2 { margin: 0; font-family: Georgia,serif; font-size: 25px; }
    .cart-title-row h2 span { color: var(--muted); font-family: inherit; font-size: 16px; }
    .cart-title-row > a { color: var(--brand); font-size: 13px; font-weight: 800; }
    .cart-item { display: grid; grid-template-columns: 104px minmax(0,1fr) auto; align-items: center; gap: 18px; border: 1px solid var(--line); border-radius: 16px; background: white; margin-bottom: 12px; padding: 14px; }
    .item-art { display: grid; place-items: center; width: 104px; height: 104px; border-radius: 12px; background: #e8e3d8; color: var(--brand); font-family: Georgia,serif; font-size: 42px; }
    .item-main h3 { margin: 0; font-size: 17px; }
    .item-main > p { margin: 6px 0 12px; color: var(--muted); font-size: 12px; }
    .quantity-control { display: inline-flex; align-items: center; gap: 14px; border: 1px solid var(--line); border-radius: 9px; padding: 3px 7px; }
    .quantity-control button { width: 24px; height: 26px; border: 0; background: transparent; color: var(--ink); font-size: 18px; }
    .quantity-control span { min-width: 16px; text-align: center; font-size: 13px; font-weight: 800; }
    .item-side { display: flex; flex-direction: column; align-items: end; gap: 20px; }
    .item-side strong { white-space: nowrap; font-size: 16px; }
    .remove-button { border: 0; background: none; color: var(--muted); font-size: 12px; text-decoration: underline; }
    .summary-card { position: sticky; top: 96px; border: 1px solid var(--line); border-radius: 18px; background: white; padding: 22px; }
    .summary-card .eyebrow { margin: 0 0 7px; }
    .summary-card h2 { margin: 0 0 22px; font-family: Georgia,serif; font-size: 25px; }
    .summary-line,.summary-total { display: flex; justify-content: space-between; margin: 13px 0; color: var(--muted); font-size: 14px; }
    .summary-line strong { color: var(--ink); }
    .free-shipping { color: var(--success) !important; }
    .summary-total { margin-top: 20px; border-top: 1px solid var(--line); padding-top: 17px; color: var(--ink); font-size: 15px; }
    .summary-total strong { font-size: 21px; }
    .checkout-button { display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: 18px; }
    .signin-note { margin: 14px 0 0; color: var(--muted); font-size: 12px; }
    .secure-note { margin: 16px 0 0; color: var(--muted); text-align: center; font-size: 11px; }
    .secure-note span { color: var(--success); font-weight: 900; }
    @media (max-width: 820px) { .cart-layout { grid-template-columns: 1fr; gap: 22px; } .summary-card { position: static; } }
    @media (max-width: 520px) { .cart-item { grid-template-columns: 72px minmax(0,1fr); gap: 12px; } .item-art { width: 72px; height: 82px; } .item-side { grid-column: 2; flex-direction: row; justify-content: space-between; align-items: center; } .item-main > p { max-width: 210px; } }
  `]
})
export class CartComponent {
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  private api = inject(ApiService);
  private router = inject(Router);
  submitting = signal(false);
  error = signal('');

  order(): void {
    if (!this.auth.user() || this.submitting()) return;
    const items = this.cart.items().map(item => ({
      product_id: item.product_id,
      quantity: item.quantity
    }));
    this.error.set('');
    this.submitting.set(true);
    this.api.createOrder(items).subscribe({
      next: () => {
        this.cart.clear();
        this.submitting.set(false);
        this.router.navigate(['/orders']);
      },
      error: () => {
        this.error.set('La commande n’a pas pu être enregistrée. Vérifiez le stock et réessayez.');
        this.submitting.set(false);
      }
    });
  }

  formatPrice(priceCents: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(priceCents / 100);
  }
}
