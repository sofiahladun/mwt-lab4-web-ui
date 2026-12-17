import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AuthResponse {
  message: string;
  token: string;
  user: {
    id: string;
    username: string;
    role: 'operator' | 'admin';
    isBlocked?: boolean;
  };
}

@Injectable({ providedIn: 'root' })
export class GatewayService {
  private readonly apiBase = 'https://obscure-space-rotary-phone-pxg5w9j49jj37gwq-8082.app.github.dev/api';

  constructor(private http: HttpClient) {}

  private authHeaders(): { headers: HttpHeaders } {
    const token = localStorage.getItem('jwt_token') || '';
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      }),
    };
  }

  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiBase}/auth/login`, { username, password });
  }

  getMe(): Observable<{ user: AuthResponse['user'] }> {
    return this.http.get<{ user: AuthResponse['user'] }>(`${this.apiBase}/auth/me`, this.authHeaders());
  }

  getPorts(): Observable<{ ports: any[] }> {
    return this.http.get<{ ports: any[] }>(`${this.apiBase}/business/ports`, this.authHeaders());
  }

  createPort(payload: { name: string; country: string; totalBerths: number }): Observable<{ port: any }> {
    return this.http.post<{ port: any }>(`${this.apiBase}/business/ports`, payload, this.authHeaders());
  }

  getShips(): Observable<{ ships: any[] }> {
    return this.http.get<{ ships: any[] }>(`${this.apiBase}/business/ships`, this.authHeaders());
  }

  createShip(payload: { name: string; imoNumber: string; flag: string; shipType: string }): Observable<{ ship: any }> {
    return this.http.post<{ ship: any }>(`${this.apiBase}/business/ships`, payload, this.authHeaders());
  }

  getBerths(): Observable<{ count: number; records: any[] }> {
    return this.http.get<{ count: number; records: any[] }>(`${this.apiBase}/business/berths`, this.authHeaders());
  }

  assignBerth(payload: {
    portId: string;
    shipId: string;
    berthNumber: string;
    status: string;
    operatorUsername: string;
  }): Observable<{ record: any }> {
    return this.http.post<{ record: any }>(`${this.apiBase}/business/berths`, payload, this.authHeaders());
  }
}