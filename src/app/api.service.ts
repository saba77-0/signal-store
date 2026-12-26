import { HttpBackend, HttpClient, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';

const API_URL = 'https://srmsapi.stepacademy.ge';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

export interface KitchenOrder {
  id: number | string;
  status?: string;
  [key: string]: unknown;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private credentials: { email: string; password: string } = {
    email: 'kitchen@itstep.ge',
    password: 'Kitchen123!',
  };

  constructor(
    private backend: HttpBackend,
    private http: HttpClient,
  ) {}

  login(email: string, password: string): Observable<AuthResponse> {
    this.credentials = { email, password };
    const request = new HttpRequest('POST', `${API_URL}/api/v1/auth/login`, { email, password });
    return this.backend.handle(request).pipe(map((response: any) => this.normalizeAuth(response.body ?? response)));
  }

  refresh(refreshToken: string): Observable<AuthResponse> {
    const request = new HttpRequest('POST', `${API_URL}/api/v1/auth/refresh`, { refreshToken });
    return this.backend.handle(request).pipe(map((response: any) => this.normalizeAuth(response.body ?? response)));
  }

  relogin(): Observable<AuthResponse> {
    return this.login(this.credentials.email, this.credentials.password);
  }

  queue(): Observable<KitchenOrder[]> {
    return this.http.get<any>(`${API_URL}/api/v1/enterprise/orders/queue`).pipe(
      map((response: any) => this.normalizeQueue(response.body ?? response)),
    );
  }

  updateStatus(id: number | string, status: string): Observable<KitchenOrder> {
    return this.http.patch<KitchenOrder>(
      `${API_URL}/api/v1/enterprise/orders/${id}/status`,
      { status },
    );
  }

  private normalizeAuth(value: any): AuthResponse {
    const data = value?.data ?? value;
    return {
      accessToken: data.accessToken ?? data.access_token ?? data.token,
      refreshToken: data.refreshToken ?? data.refresh_token,
    };
  }

  private normalizeQueue(value: any): KitchenOrder[] {
    const data = value?.data ?? value;
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.orders)) return data.orders;
    if (Array.isArray(data?.items)) return data.items;
    return [];
  }
}
