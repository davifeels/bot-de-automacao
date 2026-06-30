import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, ButtonModule, InputTextModule, PasswordModule, MessageModule],
  template: `
    <div class="h-screen flex items-center justify-center bg-slate-50">
      <form class="bg-white p-8 rounded-lg shadow w-96 flex flex-col gap-4" (ngSubmit)="submit()">
        <h1 class="text-xl font-semibold text-center">Assistente WhatsApp IA</h1>

        <input pInputText type="email" placeholder="E-mail" [(ngModel)]="email" name="email" required />
        <p-password [(ngModel)]="password" name="password" [feedback]="false" placeholder="Senha" required />

        @if (error()) {
          <p-message severity="error" [text]="error()!" />
        }

        <button pButton type="submit" label="Entrar" [loading]="loading()"></button>
      </form>
    </div>
  `,
})
export class LoginComponent {
  email = '';
  password = '';
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  async submit(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      await this.auth.login(this.email, this.password);
      this.router.navigate(['/dashboard']);
    } catch {
      this.error.set('Credenciais inválidas');
    } finally {
      this.loading.set(false);
    }
  }
}
