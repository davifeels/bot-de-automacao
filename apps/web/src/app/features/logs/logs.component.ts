import { HttpClient } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { environment } from '../../../environments/environment';

interface AuditLogRow {
  id: string;
  action: string;
  entityType: string;
  actorId: string | null;
  createdAt: string;
}

@Component({
  selector: 'app-logs',
  standalone: true,
  imports: [TableModule, DatePipe],
  template: `
    <h1 class="text-2xl font-semibold mb-4">Logs de Auditoria</h1>
    <p-table [value]="logs()" [paginator]="true" [rows]="20">
      <ng-template pTemplate="header">
        <tr><th>Ação</th><th>Entidade</th><th>Ator</th><th>Data</th></tr>
      </ng-template>
      <ng-template pTemplate="body" let-log>
        <tr>
          <td>{{ log.action }}</td>
          <td>{{ log.entityType }}</td>
          <td>{{ log.actorId ?? 'system' }}</td>
          <td>{{ log.createdAt | date: 'short' }}</td>
        </tr>
      </ng-template>
    </p-table>
  `,
})
export class LogsComponent implements OnInit {
  readonly logs = signal<AuditLogRow[]>([]);

  constructor(private readonly http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<{ data: AuditLogRow[] }>(`${environment.apiUrl}/audit-logs`).subscribe({
      next: (res) => this.logs.set(res.data),
    });
  }
}
