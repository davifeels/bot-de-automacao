import { HttpClient } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TableModule } from 'primeng/table';
import { environment } from '../../../environments/environment';

interface EventRow {
  id: string;
  title: string;
  startAt: string;
  location: string | null;
}

@Component({
  selector: 'app-agenda',
  standalone: true,
  imports: [TableModule, DatePipe],
  template: `
    <h1 class="text-2xl font-semibold mb-4">Agenda</h1>
    <p-table [value]="events()" [paginator]="true" [rows]="10">
      <ng-template pTemplate="header">
        <tr><th>Título</th><th>Data</th><th>Local</th></tr>
      </ng-template>
      <ng-template pTemplate="body" let-event>
        <tr>
          <td>{{ event.title }}</td>
          <td>{{ event.startAt | date: 'short' }}</td>
          <td>{{ event.location ?? '—' }}</td>
        </tr>
      </ng-template>
    </p-table>
  `,
})
export class AgendaComponent implements OnInit {
  readonly events = signal<EventRow[]>([]);

  constructor(private readonly http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<{ data: EventRow[] }>(`${environment.apiUrl}/events`).subscribe({
      next: (res) => this.events.set(res.data),
    });
  }
}
