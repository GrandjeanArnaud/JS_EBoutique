import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: 'customer' | 'admin';
}

interface AuthResponse {
  user: PublicUser;
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<PublicUser | null>(this.readUser());

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', { email, password }).pipe(
      tap(response => this.save(response))
    );
  }

  register(name: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/register', { name, email, password }).pipe(
      tap(response => this.save(response))
    );
  }

  logout(): void {
    localStorage.removeItem('boutique-token');
    localStorage.removeItem('boutique-user');
    this.user.set(null);
  }

  token(): string | null {
    return localStorage.getItem('boutique-token');
  }

  private save(response: AuthResponse): void {
    localStorage.setItem('boutique-token', response.token);
    localStorage.setItem('boutique-user', JSON.stringify(response.user));
    this.user.set(response.user);
  }

  private readUser(): PublicUser | null {
    const value = localStorage.getItem('boutique-user');
    return value ? JSON.parse(value) as PublicUser : null;
  }
}
