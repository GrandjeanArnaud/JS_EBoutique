import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, Product } from '../api.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="hero">
      <div class="container hero-inner">
        <div>
          <p class="eyebrow">Nouvelle sélection</p>
          <h1>La technologie utile,<br><em>choisie avec soin.</em></h1>
          <p class="hero-copy">Des accessoires fiables pour mieux travailler, créer et rester connecté.</p>
          <a class="primary-button hero-button" href="#catalogue">Découvrir la collection</a>
        </div>
        <div class="hero-visual" aria-hidden="true">
          <div class="hero-orb"></div>
          <div class="hero-card hero-card-main"><span>01</span><strong>Pour<br>vous</strong></div>
          <div class="hero-card hero-card-small"><span>HD</span></div>
        </div>
      </div>
    </section>
    <section class="container catalogue" id="catalogue">
      <div class="catalogue-heading">
        <div>
          <p class="eyebrow">Notre sélection</p>
          <h2>Produits essentiels</h2>
        </div>
        <form class="search" (submit)="searchProducts()">
          <span aria-hidden="true">⌕</span>
          <input class="field" [(ngModel)]="search" name="search" placeholder="Rechercher un produit">
          <button class="icon-button" type="submit" aria-label="Rechercher">→</button>
        </form>
      </div>
      @if (error()) { <p class="error">{{ error() }}</p> }
      @if (products().length === 0) {
        <div class="empty-state">
          <span class="empty-icon">⌕</span>
          <h3>Aucun produit trouvé</h3>
          <p>Essayez une autre recherche ou revenez au catalogue complet.</p>
        </div>
      } @else {
        <div class="grid">
          @for (product of products(); track product.id) {
            <article class="product-card">
              <a class="product-image" [routerLink]="['/products', product.id]" [attr.aria-label]="product.name">
                <span class="product-category">{{ product.category || 'Sélection' }}</span>
                <span class="product-monogram">{{ product.name.charAt(0) }}</span>
                @if (product.stock <= 5) { <span class="stock-badge">Dernières pièces</span> }
              </a>
              <div class="product-info">
                <p class="product-category-name">{{ product.category || 'Accessoires' }}</p>
                <h3><a [routerLink]="['/products', product.id]">{{ product.name }}</a></h3>
                <p class="product-description">{{ product.description }}</p>
                <div class="product-bottom">
                  <strong>{{ formatPrice(product.price_cents) }}</strong>
                  <a class="product-link" [routerLink]="['/products', product.id]">Voir <span>→</span></a>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .hero { overflow: hidden; border-bottom: 1px solid var(--line); background: #ece7dc; }
    .hero-inner { min-height: 430px; display: grid; grid-template-columns: 1.1fr .9fr; align-items: center; }
    h1 { max-width: 680px; margin: 12px 0 16px; font-family: Georgia, serif; font-size: clamp(48px, 7vw, 82px); line-height: .92; letter-spacing: -.055em; }
    h1 em { color: var(--brand); font-weight: inherit; }
    .hero-copy { max-width: 500px; margin: 0 0 28px; color: var(--muted); font-size: 18px; line-height: 1.65; }
    .hero-button { display: inline-grid; place-items: center; text-decoration: none; }
    .hero-visual { position: relative; height: 360px; }
    .hero-orb { position: absolute; width: 330px; height: 330px; right: 30px; top: 15px; border-radius: 50%; background: #f5af91; box-shadow: inset -34px -22px 60px rgba(201,83,48,.14); }
    .hero-card { position: absolute; display: flex; flex-direction: column; justify-content: space-between; border: 1px solid rgba(23,32,51,.08); background: rgba(255,255,255,.86); box-shadow: 0 24px 50px rgba(82,72,54,.16); backdrop-filter: blur(8px); }
    .hero-card-main { width: 190px; height: 230px; right: 125px; top: 62px; border-radius: 100px 100px 22px 22px; padding: 38px 28px 24px; transform: rotate(7deg); }
    .hero-card-main span { color: var(--brand); font-size: 12px; font-weight: 900; }
    .hero-card-main strong { font-family: Georgia, serif; font-size: 42px; line-height: .9; }
    .hero-card-small { width: 112px; height: 112px; right: 2px; top: 32px; place-items: center; border-radius: 50%; color: var(--brand); font-size: 24px; font-weight: 900; transform: rotate(-9deg); }
    .catalogue { padding-top: 62px; padding-bottom: 80px; }
    .catalogue-heading { display: flex; align-items: end; justify-content: space-between; margin-bottom: 28px; }
    .catalogue-heading h2 { margin: 8px 0 0; font-family: Georgia, serif; font-size: 42px; letter-spacing: -.03em; }
    .search { display: grid; grid-template-columns: 24px minmax(220px, 300px) 46px; align-items: center; width: 380px; border: 1px solid var(--line); border-radius: 14px; background: white; padding: 5px; }
    .search > span { text-align: center; color: var(--muted); }
    .search .field { border: 0; min-height: 40px; box-shadow: none; }
    .search .icon-button { width: 46px; min-height: 40px; border: 0; background: var(--navy); color: white; }
    .product-card { overflow: hidden; border: 1px solid var(--line); border-radius: 18px; background: white; transition: transform .2s ease, box-shadow .2s ease; }
    .product-card:hover { transform: translateY(-5px); box-shadow: 0 20px 45px rgba(62,55,42,.11); }
    .product-image { position: relative; height: 230px; display: grid; place-items: center; background: linear-gradient(145deg, #ebe6dc, #d8d3c7); }
    .product-category { position: absolute; top: 14px; left: 14px; border-radius: 999px; background: rgba(255,255,255,.88); padding: 7px 10px; color: var(--muted); font-size: 11px; font-weight: 800; text-transform: uppercase; }
    .product-monogram { display: grid; place-items: center; width: 128px; height: 128px; border-radius: 50%; background: #f8f6f1; color: var(--brand); box-shadow: 0 18px 38px rgba(54,48,38,.12); font-family: Georgia, serif; font-size: 58px; }
    .stock-badge { position: absolute; right: 12px; bottom: 12px; border-radius: 999px; background: #fff3df; color: #9a5a10; padding: 7px 9px; font-size: 11px; font-weight: 800; }
    .product-info { padding: 18px; }
    .product-category-name { margin: 0 0 7px; color: var(--brand); font-size: 11px; font-weight: 900; letter-spacing: .08em; text-transform: uppercase; }
    .product-info h3 { margin: 0; font-size: 20px; }
    .product-description { min-height: 42px; margin: 8px 0 16px; color: var(--muted); font-size: 14px; line-height: 1.5; }
    .product-bottom { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--line); padding-top: 15px; }
    .product-bottom strong { font-size: 20px; }
    .product-link { color: var(--brand); font-size: 13px; font-weight: 900; }
    .product-link span { margin-left: 4px; }
    .empty-state { border: 1px dashed var(--line); border-radius: 18px; background: white; padding: 70px 20px; text-align: center; }
    .empty-icon { display: inline-grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: var(--cream); color: var(--brand); font-size: 28px; }
    .empty-state h3 { margin: 14px 0 6px; }
    .empty-state p { margin: 0; color: var(--muted); }
    @media (max-width: 860px) {
      .hero-inner { grid-template-columns: 1fr; min-height: 500px; }
      .hero-visual { position: absolute; right: 8px; width: 300px; opacity: .28; }
      .hero-inner > div:first-child { position: relative; z-index: 2; }
      .catalogue-heading { align-items: flex-start; flex-direction: column; gap: 20px; }
      .search { width: 100%; grid-template-columns: 24px 1fr 46px; }
    }
  `]
})
export class CatalogueComponent {
  private api = inject(ApiService);
  products = signal<Product[]>([]);
  error = signal('');
  search = '';

  constructor() { this.searchProducts(); }

  searchProducts(): void {
    this.api.products('', this.search).subscribe({
      next: value => this.products.set(value),
      error: () => this.error.set('Impossible de charger le catalogue.')
    });
  }

  formatPrice(priceCents: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(priceCents / 100);
  }
}
