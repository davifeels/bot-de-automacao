import { HttpClient } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { environment } from '../../../environments/environment';

interface UserRow {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  status: string;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [TableModule, TagModule],
  template: `
    <h1 class="text-2xl font-semibold mb-4">Usuários</h1>
    <p-table [value]="users()" [paginator]="true" [rows]="10">
      <ng-template pTemplate="header">
        <tr><th>Nome</th><th>E-mail</th><th>Papel</th><th>Status</th></tr>
      </ng-template>
      <ng-template pTemplate="body" let-u>
        <tr>
          <td>{{ u.name ?? '—' }}</td>
          <td>{{ u.email ?? '—' }}</td>
          <td>{{ u.role }}</td>
          <td><p-tag [severity]="u.status === 'ACTIVE' ? 'success' : 'warn'" [value]="u.status" /></td>
        </tr>
      </ng-template>
    </p-table>
  `,
})
export class UsersComponent implements OnInit {
  readonly users = signal<UserRow[]>([]);

  constructor(private readonly http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<{ data: { data: UserRow[] } }>(`${environment.apiUrl}/users`).subscribe({
      next: (res) => this.users.set(res.data.data),
    });
  }
}
