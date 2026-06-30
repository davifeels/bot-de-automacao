import { HttpClient } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { CardModule } from 'primeng/card';
import { environment } from '../../../environments/environment';

interface DashboardStats {
  totalUsers: number;
  totalEvents: number;
  totalTransactions: number;
  totalClients: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CardModule],
  template: `
    <h1 class="text-2xl font-semibold mb-4">Estatísticas</h1>
    <div class="grid grid-cols-4 gap-4">
      <p-card header="Usuários">{{ stats()?.totalUsers ?? '—' }}</p-card>
      <p-card header="Compromissos">{{ stats()?.totalEvents ?? '—' }}</p-card>
      <p-card header="Transações">{{ stats()?.totalTransactions ?? '—' }}</p-card>
      <p-card header="Clientes (CRM)">{{ stats()?.totalClients ?? '—' }}</p-card>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  readonly stats = signal<DashboardStats | null>(null);

  constructor(private readonly http: HttpClient) {}

  ngOnInit(): void {
    this.http
      .get<{ data: DashboardStats }>(`${environment.apiUrl}/dashboard/stats`)
      .subscribe({ next: (res) => this.stats.set(res.data) });
  }
}
