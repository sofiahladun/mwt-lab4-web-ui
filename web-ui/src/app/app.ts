import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GatewayService } from './services/gateway-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  username = 'chief_op';
  password = 'Password123';
  currentUser: { username: string; role: string } | null = null;
  errorMsg = '';
  infoMsg = '';

  ports: any[] = [];
  ships: any[] = [];
  berths: any[] = [];

  newPort = { name: '', country: 'Ukraine', totalBerths: 10 };
  newShip = { name: '', imoNumber: '', flag: 'Ukraine', shipType: 'Cargo' };
  newBerth = { portId: '', shipId: '', berthNumber: 'Причал №1', status: 'moored' };

  constructor(private gateway: GatewayService) {}

  ngOnInit(): void {
    if (localStorage.getItem('jwt_token')) {
      this.loadDashboard();
    }
  }

  login(): void {
    this.errorMsg = '';
    this.infoMsg = '';
    this.gateway.login(this.username, this.password).subscribe({
      next: (res) => {
        localStorage.setItem('jwt_token', res.token);
        this.currentUser = { username: res.user.username, role: res.user.role };
        this.infoMsg = `Вхід виконано як ${res.user.username} (${res.user.role})`;
        this.loadDashboard();
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Помилка входу через API Gateway';
      },
    });
  }

  logout(): void {
    localStorage.removeItem('jwt_token');
    this.currentUser = null;
    this.ports = [];
    this.ships = [];
    this.berths = [];
  }

  loadDashboard(): void {
    this.gateway.getMe().subscribe({
      next: (res) => (this.currentUser = { username: res.user.username, role: res.user.role }),
      error: () => this.logout(),
    });

    this.gateway.getPorts().subscribe({
      next: (res) => {
        this.ports = res.ports || [];
        if (this.ports.length && !this.newBerth.portId) {
          this.newBerth.portId = this.ports[0]._id;
        }
      },
    });

    this.gateway.getShips().subscribe({
      next: (res) => {
        this.ships = res.ships || [];
        if (this.ships.length && !this.newBerth.shipId) {
          this.newBerth.shipId = this.ships[0]._id;
        }
      },
    });

    this.gateway.getBerths().subscribe({
      next: (res) => (this.berths = res.records || []),
    });
  }

  addPort(): void {
    this.errorMsg = '';
    this.gateway.createPort(this.newPort).subscribe({
      next: () => {
        this.infoMsg = 'Порт додано';
        this.newPort = { name: '', country: 'Ukraine', totalBerths: 10 };
        this.loadDashboard();
      },
      error: (err) => (this.errorMsg = err.error?.message || 'Помилка додавання порту'),
    });
  }

  addShip(): void {
    this.errorMsg = '';
    this.gateway.createShip(this.newShip).subscribe({
      next: () => {
        this.infoMsg = 'Корабель додано';
        this.newShip = { name: '', imoNumber: '', flag: 'Ukraine', shipType: 'Cargo' };
        this.loadDashboard();
      },
      error: (err) => (this.errorMsg = err.error?.message || 'Помилка додавання корабля'),
    });
  }

  assignShipToBerth(): void {
    this.errorMsg = '';
    const operatorUsername = this.currentUser?.username || this.username;
    this.gateway.assignBerth({ ...this.newBerth, operatorUsername }).subscribe({
      next: () => {
        this.infoMsg = 'Корабель оформлено на причалі';
        this.loadDashboard();
      },
      error: (err) => (this.errorMsg = err.error?.message || 'Помилка оформлення на причалі'),
    });
  }
}