import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, Product } from '../api.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="assistant-hero">
      <div class="assistant-glow"></div>
      <div class="container assistant-hero-inner">
        <div>
          <a class="back-link" routerLink="/">← Retour au catalogue</a>
          <p class="eyebrow">Votre shopping, en plus simple</p>
          <h1>Trouvez ce qu’il<br><em>vous faut.</em></h1>
          <p class="assistant-intro">Décrivez votre besoin. On parcourt la sélection pour vous proposer les produits qui correspondent.</p>
        </div>
        <div class="assistant-orbit" aria-hidden="true">
          <span class="orbit-dot dot-one"></span><span class="orbit-dot dot-two"></span>
          <span class="orbit-center">B</span>
          <span class="orbit-caption">Une idée<br>devient trouvaille</span>
        </div>
      </div>
    </section>

    <section class="container assistant-content">
      <form class="prompt-card" (ngSubmit)="recommend()">
        <label for="assistant-query">Qu’est-ce que vous cherchez ?</label>
        <p>Un produit, un usage ou une idée — quelques mots suffisent.</p>
        <div class="prompt-field">
          <span aria-hidden="true">✳</span>
          <input class="field" id="assistant-query" [(ngModel)]="query" name="query"
            maxlength="100" placeholder="Ex. un accessoire pour travailler en mobilité">
          <button class="primary-button" type="submit" [disabled]="loading() || !query.trim()">
            {{ loading() ? 'Recherche…' : 'Trouver' }} <span aria-hidden="true">→</span>
          </button>
        </div>
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
        <div class="suggestions">
          <span>Suggestions :</span>
          @for (suggestion of suggestions; track suggestion) {
            <button type="button" class="suggestion" (click)="useSuggestion(suggestion)">{{ suggestion }}</button>
          }
        </div>
      </form>

      @if (searched()) {
        <div class="results-heading">
          <div>
            <p class="eyebrow">Pour vous</p>
            <h2>Nos suggestions</h2>
          </div>
          <span class="result-count">{{ recommendations().length }} résultat{{ recommendations().length === 1 ? '' : 's' }}</span>
        </div>
        @if (recommendations().length) {
          <div class="results-grid">
            @for (product of recommendations(); track product.id) {
              <a class="result-card" [routerLink]="['/products', product.id]">
                <span class="result-art">{{ product.name.charAt(0) }}</span>
                <span class="result-details">
                  <small>{{ product.category || 'Sélection' }}</small>
                  <strong>{{ product.name }}</strong>
                  <span>{{ product.description }}</span>
                  <b>{{ formatPrice(product.price_cents) }} <i>→</i></b>
                </span>
              </a>
            }
          </div>
        } @else {
          <div class="no-results">
            <span>⌕</span>
            <strong>Pas encore de correspondance</strong>
            <p>Essayez avec un autre mot-clé ou explorez notre catalogue.</p>
            <a class="secondary-button" routerLink="/">Voir le catalogue</a>
          </div>
        }
      }
    </section>
  `,
  styles: [`
    .assistant-hero { position: relative; overflow: hidden; background: #ece7dc; }
    .assistant-hero-inner { position: relative; display: grid; grid-template-columns: 1.1fr .9fr; align-items: center; min-height: 340px; }
    .back-link { display: inline-block; margin-bottom: 32px; color: var(--muted); font-size: 13px; font-weight: 700; }
    .assistant-hero .eyebrow { margin-bottom: 10px; }
    h1 { margin: 0; font-family: Georgia,serif; font-size: clamp(48px,6vw,72px); line-height: .96; letter-spacing: -.05em; }
    h1 em { color: var(--brand); font-weight: inherit; }
    .assistant-intro { max-width: 470px; color: var(--muted); font-size: 16px; line-height: 1.65; }
    .assistant-glow { position: absolute; width: 350px; height: 350px; top: -40px; right: 12%; border-radius: 50%; background: #f5af91; opacity: .8; }
    .assistant-orbit { position: relative; z-index: 1; width: 290px; height: 240px; justify-self: center; }
    .orbit-center { position: absolute; inset: 42px auto auto 75px; display: grid; place-items: center; width: 130px; height: 130px; border-radius: 50%; background: #fff8f2; color: var(--brand); font-family: Georgia,serif; font-size: 68px; box-shadow: 0 20px 50px rgba(80,54,39,.14); }
    .orbit-dot { position: absolute; z-index: 2; width: 22px; height: 22px; border-radius: 50%; background: var(--brand); }
    .dot-one { top: 18px; right: 54px; }
    .dot-two { bottom: 12px; left: 34px; width: 13px; height: 13px; background: #4a7056; }
    .orbit-caption { position: absolute; right: 0; bottom: 28px; color: var(--ink); font-family: Georgia,serif; font-size: 19px; line-height: 1.05; transform: rotate(-8deg); }
    .assistant-content { max-width: 900px; padding-top: 40px; padding-bottom: 80px; }
    .prompt-card { position: relative; z-index: 2; margin-top: -6px; border: 1px solid var(--line); border-radius: 20px; background: white; padding: 26px; box-shadow: 0 18px 46px rgba(61,52,36,.08); }
    .prompt-card label { display: block; font-size: 18px; font-weight: 900; }
    .prompt-card > p { margin: 6px 0 18px; color: var(--muted); font-size: 14px; }
    .prompt-field { display: grid; grid-template-columns: 28px 1fr auto; align-items: center; gap: 8px; border: 1px solid var(--line); border-radius: 14px; padding: 6px; }
    .prompt-field > span { text-align: center; color: var(--brand); font-size: 20px; }
    .prompt-field .field { min-width: 0; border: 0; box-shadow: none; }
    .prompt-field .primary-button { white-space: nowrap; }
    .prompt-field button span { margin-left: 8px; }
    button:disabled { cursor: not-allowed; opacity: .6; }
    .suggestions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 16px; color: var(--muted); font-size: 12px; }
    .suggestion { min-height: 30px; border: 1px solid var(--line); border-radius: 99px; background: var(--cream); padding: 4px 10px; color: var(--ink); font-size: 12px; }
    .suggestion:hover { border-color: var(--brand); color: var(--brand); }
    .results-heading { display: flex; align-items: end; justify-content: space-between; margin: 42px 0 18px; }
    .results-heading .eyebrow { margin-bottom: 6px; }
    .results-heading h2 { margin: 0; font-family: Georgia,serif; font-size: 34px; letter-spacing: -.03em; }
    .result-count { color: var(--muted); font-size: 13px; }
    .results-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 14px; }
    .result-card { display: grid; grid-template-columns: 112px 1fr; gap: 16px; min-width: 0; border: 1px solid var(--line); border-radius: 16px; background: white; padding: 12px; transition: transform .18s ease, box-shadow .18s ease; }
    .result-card:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(61,52,36,.09); }
    .result-art { display: grid; place-items: center; border-radius: 12px; background: #e8e3d8; color: var(--brand); font-family: Georgia,serif; font-size: 42px; }
    .result-details { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 5px 0; }
    .result-details small { color: var(--brand); font-size: 10px; font-weight: 900; letter-spacing: .08em; text-transform: uppercase; }
    .result-details strong { font-size: 16px; }
    .result-details > span { color: var(--muted); font-size: 12px; line-height: 1.4; }
    .result-details b { display: flex; justify-content: space-between; width: 100%; margin-top: auto; font-size: 15px; }
    .result-details i { color: var(--brand); font-style: normal; }
    .no-results { display: flex; flex-direction: column; align-items: center; gap: 9px; border: 1px dashed var(--line); border-radius: 18px; background: white; padding: 38px; text-align: center; }
    .no-results > span { display: grid; place-items: center; width: 50px; height: 50px; border-radius: 50%; background: var(--cream); color: var(--brand); font-size: 25px; }
    .no-results p { margin: 0 0 6px; color: var(--muted); }
    @media (max-width: 700px) {
      .assistant-hero-inner { min-height: 320px; grid-template-columns: 1fr; }
      .assistant-orbit, .assistant-glow { display: none; }
      .back-link { margin-bottom: 24px; }
      .prompt-card { padding: 18px; }
      .prompt-field { grid-template-columns: 24px 1fr; }
      .prompt-field button { grid-column: 1 / -1; }
      .results-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class AssistantComponent {
  private api = inject(ApiService);
  query = '';
  recommendations = signal<Product[]>([]);
  loading = signal(false);
  searched = signal(false);
  error = signal('');
  readonly suggestions = ['Pour le télétravail', 'Audio', 'Accessoires USB-C'];

  useSuggestion(suggestion: string): void {
    this.query = suggestion;
    this.recommend();
  }

  recommend(): void {
    if (!this.query.trim() || this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    this.searched.set(true);
    this.api.recommend(this.query).subscribe({
      next: value => {
        this.recommendations.set(value.recommendations);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('La recherche a échoué. Réessayez dans un instant.');
        this.loading.set(false);
      }
    });
  }

  formatPrice(priceCents: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(priceCents / 100);
  }
}
