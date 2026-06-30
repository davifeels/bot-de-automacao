import { HttpClient } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';

interface ClientRow {
  id: string;
  name: string;
  phoneNumber: string | null;
  companyName: string | null;
}

@Component({
  selector: 'app-crm',
  standalone: true,
  imports: [TableModule, InputTextModule, FormsModule],
  template: `
    <h1 class="text-2xl font-semibold mb-4">CRM — Clientes</h1>
    <input pInputText placeholder="Buscar..." class="mb-4 w-80" [(ngModel)]="search" (ngModelChange)="reload()" />
    <p-table [value]="clients()" [paginator]="true" [rows]="10">
      <ng-template pTemplate="header">
        <tr><th>Nome</th><th>Telefone</th><th>Empresa</th></tr>
      </ng-template>
      <ng-template pTemplate="body" let-c>
        <tr>
          <td>{{ c.name }}</td>
          <td>{{ c.phoneNumber ?? '—' }}</td>
          <td>{{ c.companyName ?? '—' }}</td>
        </tr>
      </ng-template>
    </p-table>
  `,
})
export class CrmComponent implements OnInit {
  readonly clients = signal<ClientRow[]>([]);
  search = '';

  constructor(private readonly http: HttpClient) {}

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.http
      .get<{ data: ClientRow[] }>(`${environment.apiUrl}/clients`, { params: { q: this.search } })
      .subscribe({ next: (res) => this.clients.set(res.data) });
  }
}
