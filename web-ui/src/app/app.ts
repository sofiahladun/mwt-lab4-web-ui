import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GatewayApiService, OrderItem } from './services/gateway-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly api = inject(GatewayApiService);

  gatewayStatus = signal<string>('Перевірка...');
  servicesStatus = signal<any>(null);
  orders = signal<OrderItem[]>([]);
  errorMessage = signal<string>('');
  infoMessage = signal<string>('');

  username = 'sofia_test';
  password = 'Password123';
  jwtToken = signal<string>('');

  newOrder: OrderItem = {
    title: '',
    description: '',
    quantity: 1,
    price: 0,
    customerUsername: 'sofia_test',
  };

  ngOnInit(): void {
    this.checkHealth();
    this.loadOrders();
  }

  checkHealth(): void {
    this.errorMessage.set('');
    this.api.getGatewayHealth().subscribe({
      next: (res) => {
        this.gatewayStatus.set(`${res.service}: ${res.status}`);
      },
      error: (err) => {
        this.gatewayStatus.set('Gateway недоступний');
        this.errorMessage.set(`Помилка зʼєднання з Gateway: ${err.message}`);
      },
    });

    this.api.getServicesStatus().subscribe({
      next: (res) => this.servicesStatus.set(res),
      error: () => this.servicesStatus.set(null),
    });
  }

  signIn(): void {
    this.errorMessage.set('');
    this.infoMessage.set('');
    this.api.login(this.username, this.password).subscribe({
      next: (res) => {
        if (res?.token) {
          this.jwtToken.set(res.token);
          this.infoMessage.set('Авторизацію виконано, JWT-токен збережено.');
        } else {
          this.infoMessage.set(`Відповідь auth: ${JSON.stringify(res)}`);
        }
      },
      error: (err) => {
        this.errorMessage.set(
          err.error?.message || `Помилка авторизації: ${err.message}`
        );
      },
    });
  }

  loadOrders(): void {
    this.errorMessage.set('');
    this.api.getOrders(this.jwtToken()).subscribe({
      next: (res) => {
        const list = Array.isArray(res) ? res : res?.orders || [];
        this.orders.set(list);
      },
      error: (err) => {
        this.errorMessage.set(
          err.error?.message || `Не вдалося завантажити замовлення: ${err.message}`
        );
      },
    });
  }

  addOrder(): void {
    if (!this.newOrder.title.trim() || !this.newOrder.customerUsername.trim()) {
      this.errorMessage.set('Заповніть назву замовлення та username клієнта.');
      return;
    }

    this.errorMessage.set('');
    this.infoMessage.set('');

    this.api.createOrder(this.newOrder, this.jwtToken()).subscribe({
      next: (res) => {
        this.infoMessage.set(res?.message || 'Замовлення створено.');
        this.newOrder = {
          title: '',
          description: '',
          quantity: 1,
          price: 0,
          customerUsername: this.username || 'sofia_test',
        };
        this.loadOrders();
      },
      error: (err) => {
        this.errorMessage.set(
          err.error?.message || `Помилка створення замовлення: ${err.message}`
        );
      },
    });
  }

  changeStatus(order: OrderItem, status: string): void {
    if (!order._id) return;
    this.errorMessage.set('');
    this.api.updateOrderStatus(order._id, status, this.jwtToken()).subscribe({
      next: () => {
        this.infoMessage.set(`Статус замовлення "${order.title}" змінено на "${status}".`);
        this.loadOrders();
      },
      error: (err) => {
        this.errorMessage.set(
          err.error?.message || `Помилка зміни статусу: ${err.message}`
        );
      },
    });
  }
}