import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  description: string;
  price_cents: number;
  stock: number;
  category: string;
  image_url: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  products(category = '', search = ''): Observable<Product[]> {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (search) params.set('search', search);
    const suffix = params.size ? `?${params.toString()}` : '';
    return this.http.get<Product[]>(`/api/products${suffix}`);
  }

  product(id: number): Observable<Product> {
    return this.http.get<Product>(`/api/products/${id}`);
  }

  comments(id: number): Observable<any[]> {
    return this.http.get<any[]>(`/api/products/${id}/comments`);
  }

  addComment(id: number, rating: number, content: string): Observable<unknown> {
    return this.http.post(`/api/products/${id}/comments`, { rating, content });
  }

  createOrder(items: { product_id: number; quantity: number }[]): Observable<unknown> {
    return this.http.post('/api/orders', { items });
  }

  orders(): Observable<any[]> {
    return this.http.get<any[]>('/api/orders');
  }

  adminOrders(): Observable<any[]> {
    return this.http.get<any[]>('/api/admin/orders');
  }

  updateOrder(id: number, status: string): Observable<unknown> {
    return this.http.patch(`/api/admin/orders/${id}`, { status });
  }

  saveProduct(product: Partial<Product>, id?: number): Observable<Product> {
    return id
      ? this.http.put<Product>(`/api/products/${id}`, product)
      : this.http.post<Product>('/api/products', product);
  }

  deleteProduct(id: number): Observable<unknown> {
    return this.http.delete(`/api/products/${id}`);
  }

  recommend(query: string): Observable<{ recommendations: Product[] }> {
    return this.http.post<{ recommendations: Product[] }>('/api/assistant/recommend', { query });
  }
}
