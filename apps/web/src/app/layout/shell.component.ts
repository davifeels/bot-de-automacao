import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MenuModule } from 'primeng/menu';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';
import { AuthService } from '../core/services/auth.service';

const NAV_ITEMS: MenuItem[] = [
  { label: 'Estatísticas', icon: 'pi pi-chart-bar', routerLink: '/dashboard' },
  { label: 'Agenda', icon: 'pi pi-calendar', routerLink: '/agenda' },
  { label: 'Finanças', icon: 'pi pi-wallet', routerLink: '/finance' },
  { label: 'CRM', icon: 'pi pi-users', routerLink: '/crm' },
  { label: 'Usuários', icon: 'pi pi-user', routerLink: '/users' },
  { label: 'Logs', icon: 'pi pi-list', routerLink: '/logs' },
  { label: 'Configurações', icon: 'pi pi-cog', routerLink: '/settings' },
];

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, MenuModule, ButtonModule],
  template: `
    <div class="flex h-screen">
      <aside class="w-64 bg-slate-900 text-white flex flex-col">
        <div class="p-4 text-lg font-semibold border-b border-slate-700">Assistente WhatsApp IA</div>
        <p-menu [model]="navItems" styleClass="border-none bg-transparent flex-1" />
        <button pButton label="Sair" icon="pi pi-sign-out" class="m-4" severity="secondary" (click)="logout()"></button>
      </aside>
      <main class="flex-1 overflow-auto p-6">
        <router-outlet />
      </main>
    </div>
  `,
})
export class ShellComponent {
  readonly navItems = NAV_ITEMS;

  constructor(private readonly auth: AuthService) {}

  logout(): void {
    this.auth.logout();
  }
}
