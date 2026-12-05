import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  standalone: true,
  template: `
    <section class="card dashboard" aria-labelledby="welcome-title">
      <h1 id="welcome-title">Bienvenido, {{ auth.username() }}</h1>
      <p class="subtitle">Tu sesión está validada por el servidor.</p>
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      <button type="button" [disabled]="loading()" (click)="logout()">
        {{ loading() ? 'Cerrando…' : 'Cerrar sesión' }}
      </button>
    </section>
  `,
})
export class DashboardComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly loading = signal(false);
  readonly error = signal('');

  logout(): void {
    this.loading.set(true);
    this.auth.logout().subscribe({
      next: () => void this.router.navigate(['/login']),
      error: () => {
        this.error.set('No se pudo cerrar la sesión. Inténtalo nuevamente.');
        this.loading.set(false);
      },
    });
  }
}
