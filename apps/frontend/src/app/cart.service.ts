import { Injectable, signal } from '@angular/core';

export interface CartItem {
  product_id: number;
  name: string;
  quantity: number;
  price_cents: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly items = signal<CartItem[]>([]);

  add(product: CartItem): void {
    const found = this.items().find(item => item.product_id === product.product_id);
    if (found) {
      this.items.update(items => items.map(item =>
        item.product_id === product.product_id
          ? { ...item, quantity: item.quantity + product.quantity }
          : item
      ));
    } else {
      this.items.update(items => [...items, product]);
    }
  }

  remove(productId: number): void {
    this.items.update(items => items.filter(item => item.product_id !== productId));
  }

  setQuantity(productId: number, quantity: number): void {
    if (quantity < 1) {
      this.remove(productId);
      return;
    }
    this.items.update(items => items.map(item =>
      item.product_id === productId ? { ...item, quantity } : item
    ));
  }

  count(): number {
    return this.items().reduce((count, item) => count + item.quantity, 0);
  }

  clear(): void {
    this.items.set([]);
  }

  total(): number {
    return this.items().reduce((total, item) => total + item.price_cents * item.quantity, 0);
  }
}
