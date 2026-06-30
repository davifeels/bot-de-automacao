import { HttpClient } from '@angular/common/http';
import { Injectable, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

const REFRESH_TOKEN_KEY = 'whatsapp_ia_refresh_token';

/** Access token fica só em memória (signal) — mitiga XSS; refresh token persiste para sobreviver a reload. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly accessTokenSignal = signal<string | null>(null);
  readonly isAuthenticated = computed(() => this.accessTokenSignal() !== null);

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
  ) {}

  get accessToken(): string | null {
    return this.accessTokenSignal();
  }

  async login(email: string, password: string): Promise<void> {
    const tokens = await firstValueFrom(
      this.http.post<{ data: TokenPair }>(`${environment.apiUrl}/auth/login`, { email, password }),
    );
    this.setTokens(tokens.data);
  }

  async refresh(): Promise<string | null> {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) return null;

    try {
      const tokens = await firstValueFrom(
        this.http.post<{ data: TokenPair }>(`${environment.apiUrl}/auth/refresh`, { refreshToken }),
      );
      this.setTokens(tokens.data);
      return tokens.data.accessToken;
    } catch {
      this.logout();
      return null;
    }
  }

  logout(): void {
    this.accessTokenSignal.set(null);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    this.router.navigate(['/login']);
  }

  private setTokens(tokens: TokenPair): void {
    this.accessTokenSignal.set(tokens.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }
}
