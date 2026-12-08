import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../api.service';

interface CustomerOrder {
  id: number;
  status: 'pending' | 'paid' | 'shipped' | 'cancelled';
  total_cents: number;
  created_at: string;
}

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="orders-heading">
      <div class="container">
        <p class="eyebrow">Votre espace</p>
        <h1>Mes commandes<span>.</span></h1>
        <p>Retrouvez ici vos achats et leur statut, en un coup d’œil.</p>
      </div>
    </section>

    <section class="container orders-content">
      @if (loading()) {
        <div class="loading-state" role="status">
          <span class="loader"></span>
          <p>Récupération de vos commandes…</p>
        </div>
      } @else if (error()) {
        <div class="message-card error-card" role="alert">
          <span class="message-icon">!</span>
          <h2>Impossible de charger vos commandes</h2>
          <p>{{ error() }}</p>
          <button class="secondary-button" type="button" (click)="loadOrders()">Réessayer</button>
        </div>
      } @else if (orders().length === 0) {
        <div class="message-card empty-orders">
          <span class="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M5 4h14v17H5zM8 8h8M8 12h8M8 16h5"/><path d="M9 4V2h6v2"/></svg>
          </span>
          <p class="eyebrow">Pour commencer</p>
          <h2>Vos prochaines bonnes trouvailles seront ici.</h2>
          <p>Parcourez la sélection et passez votre première commande quand vous êtes prêt.</p>
          <a class="primary-button" routerLink="/">Explorer le catalogue <span>→</span></a>
        </div>
      } @else {
        <div class="orders-toolbar">
          <div>
            <p class="eyebrow">Historique</p>
            <h2>{{ orders().length }} commande{{ orders().length === 1 ? '' : 's' }}</h2>
          </div>
          <a class="secondary-button" routerLink="/">Continuer mes achats <span>→</span></a>
        </div>

        <div class="order-list">
          @for (order of orders(); track order.id) {
            <article class="order-card">
              <div class="order-top">
                <div class="order-identity">
                  <span class="order-icon" aria-hidden="true">B</span>
                  <div>
                    <p class="order-number">Commande #{{ order.id }}</p>
                    <time>{{ formatDate(order.created_at) }}</time>
                  </div>
                </div>
                <span class="status-badge" [class]="statusClass(order.status)">
                  <span></span>{{ statusLabel(order.status) }}
                </span>
              </div>

              @if (order.status !== 'cancelled') {
                <div class="order-progress" [attr.aria-label]="'Progression : ' + statusLabel(order.status)">
                  @for (step of progressSteps; track step.status; let i = $index) {
                    <div class="progress-step" [class.complete]="progressIndex(order.status) >= i"
                      [class.current]="progressIndex(order.status) === i">
                      <span class="step-dot">{{ progressIndex(order.status) > i ? '✓' : i + 1 }}</span>
                      <span>{{ step.label }}</span>
                    </div>
                    @if (i < progressSteps.length - 1) {
                      <span class="progress-line" [class.complete]="progressIndex(order.status) > i"></span>
                    }
                  }
                </div>
              } @else {
                <div class="cancelled-note">Cette commande a été annulée.</div>
              }

              <div class="order-bottom">
                <span>Total de la commande</span>
                <strong>{{ formatPrice(order.total_cents) }}</strong>
              </div>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .orders-heading { padding: 42px 0 34px; border-bottom: 1px solid var(--line); background: #ece7dc; }
    .orders-heading .eyebrow { margin: 0 0 7px; }
    .orders-heading h1 { margin: 0; font-family: Georgia,serif; font-size: clamp(42px,5vw,58px); letter-spacing: -.04em; }
    .orders-heading h1 span { color: var(--brand); }
    .orders-heading p:last-child { margin: 8px 0 0; color: var(--muted); }
    .orders-content { min-height: 430px; padding-top: 40px; padding-bottom: 84px; }
    .loading-state { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 320px; color: var(--muted); }
    .loader { width: 34px; height: 34px; border: 3px solid var(--line); border-top-color: var(--brand); border-radius: 50%; animation: spin .8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .message-card { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 330px; border: 1px solid var(--line); border-radius: 20px; background: white; padding: 38px 24px; text-align: center; }
    .empty-orders { border-style: dashed; }
    .empty-icon,.message-icon { display: grid; place-items: center; width: 72px; height: 72px; margin-bottom: 18px; border-radius: 50%; background: #ece7dc; color: var(--brand); }
    .empty-icon svg { width: 30px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
    .empty-orders .eyebrow { margin: 0 0 8px; }
    .message-card h2 { max-width: 520px; margin: 0; font-family: Georgia,serif; font-size: 30px; letter-spacing: -.03em; }
    .message-card p:not(.eyebrow) { max-width: 480px; margin: 9px 0 22px; color: var(--muted); line-height: 1.55; }
    .empty-orders .primary-button { display: inline-flex; align-items: center; gap: 12px; }
    .error-card { border-color: #fecaca; }
    .message-icon { width: 48px; height: 48px; background: #fff1f2; color: #b42318; font-size: 22px; font-weight: 900; }
    .error-card h2 { font-size: 25px; }
    .orders-toolbar { display: flex; align-items: end; justify-content: space-between; margin-bottom: 20px; }
    .orders-toolbar .eyebrow { margin: 0 0 5px; }
    .orders-toolbar h2 { margin: 0; font-family: Georgia,serif; font-size: 32px; letter-spacing: -.03em; }
    .orders-toolbar > a { display: inline-flex; align-items: center; gap: 10px; min-height: 42px; }
    .order-list { display: grid; gap: 14px; }
    .order-card { border: 1px solid var(--line); border-radius: 18px; background: white; padding: 20px 22px 0; }
    .order-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .order-identity { display: flex; align-items: center; gap: 12px; }
    .order-icon { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 13px; background: #fff0e9; color: var(--brand); font-size: 22px; font-weight: 900; }
    .order-number { margin: 0 0 4px; font-size: 15px; font-weight: 900; }
    .order-identity time { color: var(--muted); font-size: 12px; }
    .status-badge { display: inline-flex; align-items: center; gap: 7px; border-radius: 99px; padding: 8px 11px; font-size: 11px; font-weight: 900; }
    .status-badge > span { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
    .status-pending { background: #fff5df; color: #9a5a10; }
    .status-paid { background: #e9f6ef; color: #18794e; }
    .status-shipped { background: #eaf1ff; color: #315da8; }
    .status-cancelled { background: #fff0ef; color: #b42318; }
    .order-progress { display: flex; align-items: center; margin: 25px 6px 23px; }
    .progress-step { display: flex; align-items: center; gap: 8px; color: #98a0ad; white-space: nowrap; font-size: 11px; font-weight: 700; }
    .step-dot { display: grid; place-items: center; width: 23px; height: 23px; border: 1px solid #d5d9df; border-radius: 50%; background: white; font-size: 10px; }
    .progress-step.complete { color: var(--ink); }
    .progress-step.complete .step-dot { border-color: var(--brand); background: var(--brand); color: white; }
    .progress-step.current .step-dot { box-shadow: 0 0 0 4px rgba(255,93,58,.12); }
    .progress-line { flex: 1; height: 2px; min-width: 18px; margin: 0 10px; background: #e5e7eb; }
    .progress-line.complete { background: var(--brand); }
    .cancelled-note { margin: 22px 0; border-radius: 10px; background: #fff4f2; padding: 12px 14px; color: #a33b2c; font-size: 13px; }
    .order-bottom { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--line); padding: 15px 0; color: var(--muted); font-size: 13px; }
    .order-bottom strong { color: var(--ink); font-size: 18px; }
    @media (max-width: 620px) {
      .orders-content { padding-top: 24px; }
      .orders-toolbar { align-items: flex-start; flex-direction: column; gap: 14px; }
      .order-card { padding: 16px 14px 0; }
      .order-progress { align-items: flex-start; }
      .progress-step { flex-direction: column; gap: 5px; text-align: center; white-space: normal; }
      .progress-line { margin: 11px 5px 0; }
    }
  `]
})
export class OrdersComponent {
  private api = inject(ApiService);
  orders = signal<CustomerOrder[]>([]);
  loading = signal(true);
  error = signal('');

  readonly progressSteps = [
    { status: 'pending', label: 'En attente' },
    { status: 'paid', label: 'Confirmée' },
    { status: 'shipped', label: 'Expédiée' }
  ] as const;

  constructor() {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.orders().subscribe({
      next: orders => {
        this.orders.set(orders);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Veuillez réessayer dans quelques instants.');
        this.loading.set(false);
      }
    });
  }

  formatPrice(priceCents: number): string {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(priceCents / 100);
  }

  formatDate(date: string): string {
    return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(date.replace(' ', 'T') + 'Z'));
  }

  statusLabel(status: CustomerOrder['status']): string {
    return {
      pending: 'En attente',
      paid: 'Confirmée',
      shipped: 'Expédiée',
      cancelled: 'Annulée'
    }[status];
  }

  statusClass(status: CustomerOrder['status']): string {
    return `status-badge status-${status}`;
  }

  progressIndex(status: CustomerOrder['status']): number {
    return { pending: 0, paid: 1, shipped: 2, cancelled: -1 }[status];
  }
}
