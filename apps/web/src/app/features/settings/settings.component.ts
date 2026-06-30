import { HttpClient } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { CardModule } from 'primeng/card';
import { environment } from '../../../environments/environment';

interface CompanyInfo {
  name: string;
  document: string | null;
  timezone: string;
  subscription: { plan: string; status: string } | null;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CardModule],
  template: `
    <h1 class="text-2xl font-semibold mb-4">Configurações</h1>
    @if (company(); as c) {
      <p-card header="Empresa">
        <p><strong>Nome:</strong> {{ c.name }}</p>
        <p><strong>Documento:</strong> {{ c.document ?? '—' }}</p>
        <p><strong>Fuso horário:</strong> {{ c.timezone }}</p>
        <p><strong>Plano:</strong> {{ c.subscription?.plan ?? '—' }} ({{ c.subscription?.status ?? '—' }})</p>
      </p-card>
    }
  `,
})
export class SettingsComponent implements OnInit {
  readonly company = signal<CompanyInfo | null>(null);

  constructor(private readonly http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<{ data: CompanyInfo }>(`${environment.apiUrl}/companies/me`).subscribe({
      next: (res) => this.company.set(res.data),
    });
  }
}
