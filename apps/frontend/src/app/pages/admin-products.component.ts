import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, Product } from '../api.service';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <h1>Administration des produits</h1>
    <form (ngSubmit)="save()">
      <input [(ngModel)]="name" name="name" placeholder="Nom" required>
      <input [(ngModel)]="description" name="description" placeholder="Description">
      <input [(ngModel)]="price_cents" name="price_cents" type="number" min="0" required>
      <input [(ngModel)]="stock" name="stock" type="number" min="0" required>
      <input [(ngModel)]="category" name="category" placeholder="Catégorie">
      <input [(ngModel)]="image_url" name="image_url" placeholder="URL image">
      <button type="submit">{{ editingId ? 'Modifier' : 'Créer' }}</button>
      @if (editingId) {
        <button type="button" (click)="reset()">Annuler</button>
      }
    </form>
    @for (product of products(); track product.id) {
      <article class="card">
        <h2>{{ product.name }}</h2>
        <p>Stock : {{ product.stock }}</p>
        <button type="button" (click)="edit(product)">Modifier</button>
        <button type="button" (click)="remove(product.id)">Supprimer</button>
      </article>
    }
  `
})
export class AdminProductsComponent {
  private api = inject(ApiService);
  products = signal<Product[]>([]);
  editingId: number | null = null;
  name = '';
  description = '';
  price_cents = 0;
  stock = 0;
  category = '';
  image_url = '';

  constructor() { this.load(); }

  load(): void {
    this.api.products().subscribe(value => this.products.set(value));
  }

  save(): void {
    this.api.saveProduct({
      name: this.name,
      description: this.description,
      price_cents: this.price_cents,
      stock: this.stock,
      category: this.category,
      image_url: this.image_url
    }, this.editingId ?? undefined).subscribe(() => {
      this.reset();
      this.load();
    });
  }

  edit(product: Product): void {
    this.editingId = product.id;
    this.name = product.name;
    this.description = product.description;
    this.price_cents = product.price_cents;
    this.stock = product.stock;
    this.category = product.category;
    this.image_url = product.image_url;
  }

  reset(): void {
    this.editingId = null;
    this.name = '';
    this.description = '';
    this.price_cents = 0;
    this.stock = 0;
    this.category = '';
    this.image_url = '';
  }

  remove(id: number): void {
    this.api.deleteProduct(id).subscribe(() => this.load());
  }
}
