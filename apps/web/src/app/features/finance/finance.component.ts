import { HttpClient } from '@angular/common/http';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { environment } from '../../../environments/environment';

interface TransactionRow {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amountCents: number;
  description: string;
  occurredAt: string;
}

@Component({
  selector: 'app-finance',
  standalone: true,
  imports: [TableModule, TagModule, DatePipe, CurrencyPipe],
  template: `
    <h1 class="text-2xl font-semibold mb-4">Finanças</h1>
    <p-table [value]="transactions()" [paginator]="true" [rows]="10">
      <ng-template pTemplate="header">
        <tr><th>Descrição</th><th>Tipo</th><th>Valor</th><th>Data</th></tr>
      </ng-template>
      <ng-template pTemplate="body" let-t>
        <tr>
          <td>{{ t.description }}</td>
          <td><p-tag [severity]="t.type === 'INCOME' ? 'success' : 'danger'" [value]="t.type === 'INCOME' ? 'Entrada' : 'Saída'" /></td>
          <td>{{ t.amountCents / 100 | currency: 'BRL' }}</td>
          <td>{{ t.occurredAt | date: 'short' }}</td>
        </tr>
      </ng-template>
    </p-table>
  `,
})
export class FinanceComponent implements OnInit {
  readonly transactions = signal<TransactionRow[]>([]);

  constructor(private readonly http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<{ data: TransactionRow[] }>(`${environment.apiUrl}/transactions`).subscribe({
      next: (res) => this.transactions.set(res.data),
    });
  }
}
