import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, Product } from '../api.service';
import { AuthService } from '../auth.service';
import { CartService } from '../cart.service';

interface ProductComment {
  id: number;
  rating: number;
  content: string;
  created_at: string;
  author: string;
}

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container product-page">
      <a class="back-link" routerLink="/">← Retour au catalogue</a>
      @if (error()) {
        <div class="product-error">
          <span>!</span><h1>Ce produit est introuvable</h1>
          <p>{{ error() }}</p><a class="primary-button" routerLink="/">Revenir au catalogue</a>
        </div>
      } @else if (product()) {
        <section class="product-detail">
          <div class="product-stage">
            <span class="stage-category">{{ product()!.category || 'Sélection' }}</span>
            <div class="stage-orb"><span>{{ product()!.name.charAt(0) }}</span></div>
            <div class="stage-note"><span>Choisi<br>pour vous</span><b>✳</b></div>
          </div>
          <div class="product-copy">
            <p class="eyebrow">{{ product()!.category || 'La sélection Boutique' }}</p>
            <h1>{{ product()!.name }}</h1>
            <div class="rating-line">
              <span class="stars" aria-label="Note des clients">★★★★★</span>
              <a href="#reviews">{{ comments().length }} avis client{{ comments().length === 1 ? '' : 's' }}</a>
            </div>
            <p class="product-description">{{ product()!.description }}</p>
            <strong class="price">{{ formatPrice(product()!.price_cents) }}</strong>
            <div class="availability">
              <span class="availability-dot" [class.low-stock]="product()!.stock < 5"></span>
              @if (product()!.stock > 0) {
                <span>En stock <small>— {{ product()!.stock }} disponible{{ product()!.stock === 1 ? '' : 's' }}</small></span>
              } @else {
                <span class="out-of-stock">Temporairement indisponible</span>
              }
            </div>
            <div class="buy-row">
              <label class="quantity-picker">
                <span class="visually-hidden">Quantité</span>
                <button type="button" aria-label="Diminuer la quantité" (click)="decreaseQuantity()">−</button>
                <input [(ngModel)]="quantity" name="quantity" type="number" min="1" [max]="product()!.stock">
                <button type="button" aria-label="Augmenter la quantité" (click)="increaseQuantity()">+</button>
              </label>
              <button class="primary-button add-button" type="button"
                [disabled]="product()!.stock < 1" (click)="addToCart()">
                {{ added() ? 'Ajouté au panier ✓' : 'Ajouter au panier' }}
                @if (!added()) { <span>→</span> }
              </button>
            </div>
            <p class="delivery-note"><span>✓</span> Livraison offerte dès 50 € · Retours sous 30 jours</p>
          </div>
        </section>

        <section class="reviews" id="reviews">
          <div class="reviews-heading">
            <div><p class="eyebrow">Ils l’ont essayé</p><h2>Avis clients</h2></div>
            <span>{{ comments().length }} avis</span>
          </div>
          @if (comments().length) {
            <div class="review-list">
              @for (comment of comments(); track comment.id) {
                <article class="review-card">
                  <div class="review-avatar">{{ comment.author.charAt(0).toUpperCase() }}</div>
                  <div class="review-body">
                    <div class="review-title"><strong>{{ comment.author }}</strong><time>{{ formatDate(comment.created_at) }}</time></div>
                    <span class="stars" [attr.aria-label]="comment.rating + ' sur 5'">{{ stars(comment.rating) }}</span>
                    <p>{{ comment.content }}</p>
                  </div>
                </article>
              }
            </div>
          } @else {
            <div class="first-review">
              <strong>Pas encore d’avis</strong>
              <p>Soyez la première personne à partager votre expérience.</p>
            </div>
          }
          <div class="comment-panel">
            <div><p class="eyebrow">Votre expérience compte</p><h3>Laissez un avis</h3></div>
            @if (auth.user()) {
              <form (ngSubmit)="submitComment()">
                <label for="rating">Votre note</label>
                <select class="field rating-select" id="rating" [(ngModel)]="rating" name="rating">
                  <option [ngValue]="5">★★★★★ — Excellent</option>
                  <option [ngValue]="4">★★★★☆ — Très bien</option>
                  <option [ngValue]="3">★★★☆☆ — Bien</option>
                  <option [ngValue]="2">★★☆☆☆ — Peut mieux faire</option>
                  <option [ngValue]="1">★☆☆☆☆ — Décevant</option>
                </select>
                <label for="review-content">Votre commentaire</label>
                <textarea class="field" id="review-content" [(ngModel)]="content" name="content"
                  maxlength="1000" placeholder="Qu’avez-vous pensé de ce produit ?" required></textarea>
                @if (commentError()) { <p class="error" role="alert">{{ commentError() }}</p> }
                <button class="primary-button" type="submit" [disabled]="submitting() || !content.trim()">
                  {{ submitting() ? 'Publication…' : 'Publier mon avis' }} <span>→</span>
                </button>
              </form>
            } @else {
              <p class="signin-prompt">Connectez-vous pour partager votre expérience. <a routerLink="/login">Se connecter →</a></p>
            }
          </div>
        </section>
      } @else {
        <div class="loading-state"><span class="loader"></span><p>Chargement du produit…</p></div>
      }
    </div>
  `,
  styles: [`
    .product-page { padding-top: 26px; padding-bottom: 80px; }
    .back-link { display: inline-block; margin-bottom: 24px; color: var(--muted); font-size: 13px; font-weight: 700; }
    .product-detail { display: grid; grid-template-columns: minmax(0,1.05fr) minmax(0,.95fr); gap: clamp(32px,7vw,86px); align-items: center; }
    .product-stage { position: relative; display: grid; place-items: center; min-height: 440px; overflow: hidden; border-radius: 22px; background: #e9e4d9; }
    .stage-category { position: absolute; z-index: 2; top: 20px; left: 20px; border-radius: 99px; background: rgba(255,255,255,.86); padding: 8px 12px; color: var(--muted); font-size: 11px; font-weight: 900; text-transform: uppercase; }
    .stage-orb { display: grid; place-items: center; width: min(58vw,280px); height: min(58vw,280px); border-radius: 50%; background: #fffaf3; box-shadow: 0 25px 55px rgba(72,59,39,.14); }
    .stage-orb span { color: var(--brand); font-family: Georgia,serif; font-size: 120px; }
    .stage-note { position: absolute; right: 24px; bottom: 24px; display: flex; align-items: center; gap: 12px; border-radius: 14px; background: white; padding: 12px 16px; box-shadow: 0 12px 28px rgba(72,59,39,.1); transform: rotate(-4deg); }
    .stage-note span { font-family: Georgia,serif; font-size: 16px; font-weight: 800; line-height: 1; }
    .stage-note b { color: var(--brand); font-size: 23px; }
    .product-copy .eyebrow { margin: 0 0 9px; }
    .product-copy h1 { margin: 0; font-family: Georgia,serif; font-size: clamp(38px,5vw,58px); line-height: 1; letter-spacing: -.05em; }
    .rating-line { display: flex; align-items: center; gap: 10px; margin: 17px 0 23px; }
    .stars { color: #e79a30; letter-spacing: 2px; }
    .rating-line a { color: var(--muted); font-size: 12px; text-decoration: underline; }
    .product-description { color: var(--muted); font-size: 16px; line-height: 1.65; }
    .price { display: block; margin-top: 22px; font-size: 30px; }
    .availability { display: flex; align-items: center; gap: 8px; margin: 14px 0 22px; font-size: 13px; font-weight: 800; }
    .availability small { color: var(--muted); font-weight: 500; }
    .availability-dot { width: 9px; height: 9px; border-radius: 50%; background: #20a36a; }
    .availability-dot.low-stock { background: #e79a30; }
    .out-of-stock { color: #b42318; }
    .buy-row { display: flex; gap: 10px; }
    .quantity-picker { display: flex; align-items: center; border: 1px solid var(--line); border-radius: 12px; background: white; padding: 4px; }
    .quantity-picker button { width: 32px; height: 36px; border: 0; background: transparent; font-size: 19px; }
    .quantity-picker input { width: 38px; border: 0; text-align: center; font-weight: 800; appearance: textfield; }
    .quantity-picker input::-webkit-inner-spin-button { appearance: none; }
    .add-button { display: flex; align-items: center; justify-content: space-between; flex: 1; }
    .add-button:disabled { cursor: not-allowed; opacity: .5; }
    .delivery-note { margin-top: 18px; color: var(--muted); font-size: 12px; }
    .delivery-note span { color: var(--success); font-weight: 900; }
    .reviews { max-width: 850px; margin: 64px auto 0; }
    .reviews-heading { display: flex; align-items: end; justify-content: space-between; margin-bottom: 16px; }
    .reviews-heading .eyebrow { margin: 0 0 5px; }
    .reviews-heading h2 { margin: 0; font-family: Georgia,serif; font-size: 34px; }
    .reviews-heading > span { color: var(--muted); font-size: 13px; }
    .review-list { display: grid; gap: 10px; }
    .review-card { display: grid; grid-template-columns: 42px 1fr; gap: 13px; border: 1px solid var(--line); border-radius: 14px; background: white; padding: 16px; }
    .review-avatar { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; background: #ece7dc; color: var(--brand); font-weight: 900; }
    .review-title { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; }
    .review-title time { color: var(--muted); font-size: 11px; }
    .review-body .stars { display: inline-block; margin-top: 5px; font-size: 12px; }
    .review-body p { margin: 5px 0 0; color: var(--muted); font-size: 14px; line-height: 1.5; }
    .first-review { border: 1px dashed var(--line); border-radius: 14px; background: white; padding: 20px; }
    .first-review p { margin: 6px 0 0; color: var(--muted); font-size: 13px; }
    .comment-panel { display: grid; grid-template-columns: .8fr 1.2fr; gap: 24px; margin-top: 18px; border-radius: 18px; background: #ece7dc; padding: 22px; }
    .comment-panel .eyebrow { margin: 0 0 6px; }
    .comment-panel h3 { margin: 0; font-family: Georgia,serif; font-size: 25px; }
    .comment-panel form { display: flex; flex-direction: column; gap: 8px; }
    .comment-panel label { margin-top: 5px; font-size: 12px; font-weight: 800; }
    .rating-select { max-width: 100%; }
    .comment-panel form button { display: flex; align-items: center; justify-content: space-between; margin-top: 4px; }
    .signin-prompt { align-self: center; color: var(--muted); font-size: 14px; line-height: 1.6; }
    .signin-prompt a { color: var(--brand); font-weight: 900; }
    .product-error,.loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 420px; text-align: center; }
    .product-error > span { display: grid; place-items: center; width: 50px; height: 50px; border-radius: 50%; background: #fff0ee; color: var(--brand); font-size: 24px; font-weight: 900; }
    .product-error h1 { font-family: Georgia,serif; }
    .product-error p,.loading-state p { color: var(--muted); }
    .loader { width: 34px; height: 34px; border: 3px solid var(--line); border-top-color: var(--brand); border-radius: 50%; animation: spin .8s linear infinite; }
    .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 760px) {
      .product-detail { grid-template-columns: 1fr; gap: 26px; }
      .product-stage { min-height: 320px; }
      .stage-orb { width: 210px; height: 210px; }
      .stage-orb span { font-size: 90px; }
      .product-copy h1 { font-size: 42px; }
      .reviews { margin-top: 42px; }
      .comment-panel { grid-template-columns: 1fr; }
    }
  `]
})
export class ProductComponent {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private cart = inject(CartService);
  readonly auth = inject(AuthService);
  product = signal<Product | null>(null);
  comments = signal<ProductComment[]>([]);
  error = signal('');
  commentError = signal('');
  submitting = signal(false);
  added = signal(false);
  quantity = 1;
  rating = 5;
  content = '';

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id < 1) {
      this.error.set('Le lien du produit n’est pas valide.');
      return;
    }
    this.api.product(id).subscribe({
      next: value => this.product.set(value),
      error: () => this.error.set('Le produit demandé n’existe pas ou n’est plus disponible.')
    });
    this.loadComments(id);
  }

  addToCart(): void {
    const product = this.product();
    if (!product || product.stock < 1) return;
    const quantity = Math.min(Math.max(1, Number(this.quantity) || 1), product.stock);
    this.cart.add({
      product_id: product.id,
      name: product.name,
      quantity,
      price_cents: product.price_cents
    });
    this.added.set(true);
    setTimeout(() => this.added.set(false), 1800);
  }

  decreaseQuantity(): void {
    this.quantity = Math.max(1, this.quantity - 1);
  }

  increaseQuantity(): void {
    const stock = this.product()?.stock ?? 1;
    this.quantity = Math.min(stock, this.quantity + 1);
  }

  submitComment(): void {
    const product = this.product();
    if (!product || !this.auth.user() || this.submitting()) return;
    this.commentError.set('');
    this.submitting.set(true);
    this.api.addComment(product.id, this.rating, this.content).subscribe({
      next: () => {
        this.content = '';
        this.submitting.set(false);
        this.loadComments(product.id);
      },
      error: () => {
        this.commentError.set('Impossible de publier cet avis. Vérifiez votre connexion et réessayez.');
        this.submitting.set(false);
      }
    });
  }

  formatPrice(priceCents: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(priceCents / 100);
  }

  formatDate(date: string): string {
    return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(date));
  }

  stars(rating: number): string {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  private loadComments(productId: number): void {
    this.api.comments(productId).subscribe({
      next: comments => this.comments.set(comments),
      error: () => this.commentError.set('Les avis ne peuvent pas être chargés pour le moment.')
    });
  }
}
