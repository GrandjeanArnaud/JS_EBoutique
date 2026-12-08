import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../api.service';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <h1>Administration des commandes</h1>
    @for (order of orders(); track order.id) {
      <article class="card">
        <p>Commande #{{ order.id }} - {{ order.name }} ({{ order.email }})</p>
        <select [(ngModel)]="order.status" (change)="update(order.id, order.status)">
          <option value="pending">pending</option>
          <option value="paid">paid</option>
          <option value="shipped">shipped</option>
          <option value="cancelled">cancelled</option>
        </select>
      </article>
    }
  `
})
export class AdminOrdersComponent {
  private api = inject(ApiService);
  orders = signal<any[]>([]);
  constructor() { this.load(); }
  load(): void { this.api.adminOrders().subscribe(value => this.orders.set(value)); }
  update(id: number, status: string): void {
    this.api.updateOrder(id, status).subscribe(() => this.load());
  }
}
