import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GATEWAY_URL } from '../app.config';

export interface OrderItem {
  _id?: string;
  title: string;
  description?: string;
  quantity: number;
  price: number;
  status?: string;
  customerUsername: string;
}

@Injectable({ providedIn: 'root' })
export class GatewayApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(GATEWAY_URL).replace(/\/+$/, '');

  private authHeaders(token: string): HttpHeaders {
    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }

  getGatewayHealth(): Observable<any> {
    return this.http.get(`${this.baseUrl}/health`);
  }

  getServicesStatus(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/status`);
  }

  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/auth/login`, { username, password });
  }

  getOrders(token = ''): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/business/orders`, {
      headers: this.authHeaders(token),
    });
  }

  createOrder(order: OrderItem, token = ''): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/business/orders`, order, {
      headers: this.authHeaders(token),
    });
  }

  updateOrderStatus(id: string, status: string, token = ''): Observable<any> {
    return this.http.patch(
      `${this.baseUrl}/api/business/orders/${id}/status`,
      { status },
      { headers: this.authHeaders(token) }
    );
  }
}